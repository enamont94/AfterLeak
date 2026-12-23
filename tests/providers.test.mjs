import { test } from "node:test";
import assert from "node:assert/strict";
import { get, limiter } from "../providers/http.ts";
import {
  breachFindings,
  hibp,
  mapClasses,
  parseBreaches,
  searchBreaches,
} from "../providers/hibp.ts";
import {
  parseRange,
  pwnedPasswords,
  sha1,
} from "../providers/pwned-passwords.ts";
import {
  advisories,
  breaches,
  knowledge,
  passwords,
} from "../providers/index.ts";
import { taxonomy } from "../taxonomy.ts";
// Shape taken from the documented breach model; values are fictional.
const entry = (more = {}) => ({
  Name: "Exemple",
  Title: "Société Exemple",
  Domain: "exemple.fr",
  BreachDate: "2024-03-02",
  AddedDate: "2024-04-01T00:00:00Z",
  Description: "<a href='javascript:alert(1)'>x</a>",
  LogoPath: "https://logos.example/x.png",
  DataClasses: ["Email addresses", "Passwords", "Astrological signs"],
  IsVerified: true,
  IsFabricated: false,
  IsSensitive: false,
  IsRetired: false,
  IsSpamList: false,
  ...more,
});
const ok = (data) => async () => ({ ok: true, data });

test("breach catalogue is validated and stripped", async () => {
  const [b] = parseBreaches(
    JSON.stringify([entry(), entry({ IsRetired: true })]),
  );
  assert.ok(!/javascript|logos/.test(JSON.stringify(b)));
  assert.deepEqual(mapClasses(b), {
    ids: ["email", "password"],
    other: ["Astrological signs"],
  });
  for (const bad of [
    "",
    "{}",
    "<html>",
    "[]",
    "[1,2]",
    JSON.stringify([entry({ BreachDate: 3 })]),
  ])
    assert.equal(parseBreaches(bad), null, bad);
});
test("dates and flags come from the source, or stay empty", () => {
  const read = (more) => parseBreaches(JSON.stringify([entry(more)]))[0];
  assert.equal(read({ AddedDate: "2024-05-06T00:00:00Z" }).added, "2024-05-06");
  for (const AddedDate of ["soon", 5, null])
    assert.equal(read({ AddedDate }).added, "");
  for (const [flag, field] of [
    ["IsVerified", "verified"],
    ["IsFabricated", "fabricated"],
    ["IsSensitive", "sensitive"],
    ["IsSpamList", "spamList"],
  ]) {
    assert.equal(read({ [flag]: true })[field], true, flag);
    // Anything but a plain "true" is not a yes.
    for (const v of [false, "true", 1])
      assert.equal(read({ [flag]: v })[field], false, flag);
  }
});
test("search is local, tolerant and ranked", () => {
  const all = parseBreaches(
    JSON.stringify([
      entry(),
      entry({ Name: "Sup", Title: "Super Exemple", Domain: "" }),
    ]),
  );
  assert.equal(searchBreaches(all, "societe exemple")[0].id, "Exemple");
  assert.equal(searchBreaches(all, "https://www.exemple.fr")[0].id, "Exemple");
  assert.equal(searchBreaches(all, "exemple").length, 2);
  assert.deepEqual(searchBreaches(all, "x"), []);
});
test("a catalogue entry alone never confirms a personal exposure", () => {
  const [b] = parseBreaches(JSON.stringify([entry()]));
  assert.ok(
    breachFindings(b, false).every(
      (f) => f.status === "POSSIBLE_EXPOSURE" && f.confidence === "low",
    ),
  );
  assert.ok(
    breachFindings(b, true).every((f) => f.status === "CONFIRMED_EXPOSURE"),
  );
  assert.ok(
    breachFindings(b, true).every(
      (f) =>
        taxonomy.some((t) => t.id === f.id) &&
        f.evidence.includes("Have I Been Pwned"),
    ),
  );
});
test("disabled, failing and malformed providers say so", async () => {
  const never = () => assert.fail("no request expected");
  assert.deepEqual(await hibp(false, never).catalogue(), {
    ok: false,
    reason: "disabled",
  });
  assert.deepEqual(await pwnedPasswords(false, never).count("x"), {
    ok: false,
    reason: "disabled",
  });
  assert.deepEqual(await hibp(true, ok("<html>")).catalogue(), {
    ok: false,
    reason: "invalid",
  });
  assert.deepEqual(await pwnedPasswords(true, ok("captcha")).count("x"), {
    ok: false,
    reason: "invalid",
  });
  for (const reason of ["offline", "timeout", "rate-limited", "unavailable"]) {
    const fail = async () => ({ ok: false, reason });
    assert.deepEqual(await hibp(true, fail).catalogue(), { ok: false, reason });
    assert.deepEqual(await pwnedPasswords(true, fail).count("x"), {
      ok: false,
      reason,
    });
  }
});
test("catalogue is requested once, without any user data", async () => {
  const calls = [];
  const p = hibp(
    true,
    async (url) => (
      calls.push(url),
      { ok: true, data: JSON.stringify([entry()]) }
    ),
  );
  await p.catalogue();
  await p.catalogue();
  assert.deepEqual(calls, ["https://haveibeenpwned.com/api/v3/breaches"]);
});
test("only five hash characters leave the device", async () => {
  // SHA-1 of "password" is a public test vector.
  assert.equal(
    await sha1("password"),
    "5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8",
  );
  let seen;
  const p = pwnedPasswords(true, async (url, options) => {
    seen = [url, options];
    return {
      ok: true,
      data:
        "1E4C9B93F3F0682250B6CF8331B7EE68FD8:42\r\n" + "0".repeat(35) + ":0",
    };
  });
  assert.deepEqual(await p.count("password"), { ok: true, data: 42 });
  assert.equal(seen[0], "https://api.pwnedpasswords.com/range/5BAA6");
  assert.equal(seen[1].headers["Add-Padding"], "true");
  assert.equal(parseRange("0".repeat(35) + ":0", "1".repeat(35)), 0);
  assert.equal(parseRange("", "1".repeat(35)), null);
});
test("transport: status codes, timeout, size and privacy options", async (t) => {
  const real = globalThis.fetch;
  t.after(() => (globalThis.fetch = real));
  let options;
  const reply = (status, body = "") =>
    (globalThis.fetch = async (_, o) => (
      (options = o),
      new Response(body, { status })
    ));
  reply(200, "ok");
  assert.deepEqual(await get("https://x.example"), { ok: true, data: "ok" });
  assert.equal(options.credentials, "omit");
  assert.equal(options.referrerPolicy, "no-referrer");
  assert.equal(options.redirect, "error");
  reply(429);
  assert.equal((await get("https://x.example")).reason, "rate-limited");
  reply(503);
  assert.equal((await get("https://x.example")).reason, "unavailable");
  reply(200, "12345");
  assert.equal(
    (await get("https://x.example", { maxLength: 4 })).reason,
    "invalid",
  );
  globalThis.fetch = (_, { signal }) =>
    new Promise((_, no) =>
      signal.addEventListener("abort", () => no(new Error("aborted"))),
    );
  assert.equal(
    (await get("https://x.example", { timeout: 10 })).reason,
    "timeout",
  );
  globalThis.fetch = async () => {
    throw new TypeError("network");
  };
  assert.equal((await get("https://x.example")).reason, "unavailable");
});
test("local rate limiter", () => {
  let now = 0;
  const allow = limiter(100, () => now);
  assert.ok(allow() && !allow());
  now = 100;
  assert.ok(allow());
});
test("static providers need no network", () => {
  for (const p of [advisories, knowledge]) assert.equal(p.origin, null);
  assert.ok(
    advisories.list().every((a) => new URL(a.url).protocol === "https:"),
  );
  assert.ok(knowledge.size > 15);
  assert.ok(breaches.enabled && passwords.enabled);
});
