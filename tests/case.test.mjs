import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { newCase, restore } from "../lib/case.ts";
import { minPassphrase, open, seal } from "../lib/vault.ts";
const pass = "correct horse battery";
const sample = {
  ...newCase(),
  choices: { iban: "CONFIRMED_EXPOSURE" },
  done: ["bank"],
  notes: "Dossier 42 secret",
};
test("encrypted case round trip; nothing readable in the output", async () => {
  const sealed = await seal(sample, pass);
  const text = JSON.stringify(sealed);
  for (const word of ["iban", "Dossier", "CONFIRMED", pass])
    assert.ok(!text.includes(word));
  assert.deepEqual(restore(await open(JSON.parse(text), pass)), sample);
  const again = await seal(sample, pass);
  assert.notEqual(again.salt, sealed.salt);
  assert.notEqual(again.iv, sealed.iv);
});
test("wrong passphrase, tampering and weakened parameters are refused", async () => {
  const sealed = await seal(sample, pass);
  await assert.rejects(open(sealed, "another passphrase"), /passphrase/);
  const flipped = (sealed.data[5] === "A" ? "B" : "A") + sealed.data.slice(6);
  await assert.rejects(
    open({ ...sealed, data: sealed.data.slice(0, 5) + flipped }, pass),
    /passphrase/,
  );
  await assert.rejects(
    open({ ...sealed, iterations: 200000 }, pass),
    /passphrase/,
  );
  for (const bad of [
    { ...sealed, iterations: 1 },
    { ...sealed, iterations: 1e9 },
    { ...sealed, app: "x" },
    { ...sealed, salt: 4 },
    null,
    [],
  ])
    await assert.rejects(open(bad, pass), /format/);
  await assert.rejects(seal(sample, "x".repeat(minPassphrase - 1)), /short/);
});
test("imported cases are rebuilt from known fields only", () => {
  const c = restore({
    v: 1,
    choices: {
      iban: "CONFIRMED_EXPOSURE",
      evil: "CONFIRMED_EXPOSURE",
      email: "<x>",
    },
    context: { fraud: "yes", reuse: true, unsure: "yes" },
    done: ["bank", "bank", "nope", 3],
    notes: "n".repeat(10000),
    history: [{ at: "x", what: "ok" }, null, { what: 5 }],
    extra: 1,
    __proto__: { polluted: true },
  });
  assert.deepEqual(c.choices, { iban: "CONFIRMED_EXPOSURE" });
  assert.deepEqual(c.context, {
    fraud: false,
    reuse: true,
    secured: false,
    phished: false,
    blocked: false,
    mfa: false,
    unsure: false,
    age: "",
    country: "FR",
  });
  // A case saved by an earlier version opens as an incident, nothing invented.
  assert.equal(c.purpose, "incident");
  assert.deepEqual([c.watch, c.settled, c.law], [[], {}, "XX"]);
  const bad = restore({ v: 1, purpose: "x", watch: ["iban", "no"], law: "ZZ" });
  assert.deepEqual(
    [bad.purpose, bad.watch, bad.law],
    ["incident", ["iban"], "XX"],
  );
  assert.deepEqual(c.done, ["bank"]);
  assert.equal(c.notes.length, 4000);
  assert.equal(c.history.length, 1);
  assert.ok(!("extra" in c) && !("polluted" in c));
  for (const wrong of [null, 3, {}, { v: 2 }])
    assert.throws(() => restore(wrong));
});
test("edited letters are kept, bounded and filtered", () => {
  const c = restore({
    v: 1,
    letters: {
      "access-fr": "x".repeat(9000),
      __proto__: "a",
      "bad key": "b",
      "erasure-en": 5,
    },
  });
  assert.deepEqual(Object.keys(c.letters), ["access-fr", "erasure-en"]);
  assert.equal(c.letters["access-fr"].length, 8000);
  assert.equal(c.letters["erasure-en"], "");
  assert.deepEqual(restore({ v: 1 }).letters, {});
});

test("a case really written by version 0.6 opens without losing anything", async () => {
  const file = readFileSync(
    new URL("data/case-0.6.json", import.meta.url),
    "utf8",
  );
  const raw = await open(JSON.parse(file), "phrase secrète fictive 0.6");
  const now = restore(raw);
  assert.equal(Object.keys(raw.choices).length, 46);
  assert.deepEqual(now.choices, raw.choices);
  assert.deepEqual(now.done, raw.done);
  assert.deepEqual(now.letters, raw.letters);
  assert.equal(now.notes, raw.notes);
  assert.equal(now.purpose, "incident");
});
test("an answer of unknown origin is dropped, a known one is kept", () => {
  const c = restore({
    v: 1,
    settled: { email: "magic", phone: "decided", nothing: "agreed" },
  });
  assert.deepEqual(c.settled, { phone: "decided" });
});
