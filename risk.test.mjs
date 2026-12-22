import { test } from "node:test";
import assert from "node:assert/strict";
import { assess } from "./risk.ts";
import { taxonomy } from "./taxonomy.ts";
const clean = { fraud: false, reuse: false, secured: false };
const run = (ids, maybe = [], ctx = {}) =>
  assess(true, ids, maybe, { ...clean, ...ctx });
const keys = (plan) => plan.actions.map((a) => a.id);
test("no data gives a general plan without claiming exposure", () => {
  assert.equal(run([]).level, "Information");
  assert.deepEqual(keys(run([])), ["scope", "clarify", "follow", "phishing"]);
  assert.equal(keys(run([], [], { fraud: true }))[0], "respond");
});
test("all taxonomy categories receive risk guidance in both languages", () => {
  for (const item of taxonomy) {
    for (const en of [true, false]) {
      const certain = assess(en, [item.id], [], clean);
      const maybe = assess(en, [], [item.id], clean);
      assert.ok(certain.risks.length, item.id);
      assert.ok(
        maybe.risks.every((r) => r.startsWith(en ? "Verify" : "À vérifier")),
      );
      assert.ok(keys(maybe).includes("clarify"));
      assert.deepEqual(keys(certain), keys(run([item.id, item.id], [item.id])));
    }
  }
});
test("combined exposures select specific risk labels", () => {
  for (const [a, b, message] of [
    ["email", "password", "sign-in"],
    ["phone", "iban", "adviser"],
    ["name", "proof", "application"],
    ["name", "passport", "documents"],
    ["phone", "card", "impersonation"],
    ["address", "birthdate", "Impersonation"],
    ["health", "name", "records"],
  ]) {
    assert.ok(run([a, b]).risks.some((r) => r.includes(message)));
    assert.ok(
      run([a], [b]).risks.some(
        (r) => r.includes(message) && r.startsWith("Verify"),
      ),
    );
  }
  assert.ok(
    run(["phone", "card"], ["iban"]).risks.includes("Bank impersonation call"),
  );
});
test("priorities do not accumulate; changed password leaves reuse and sessions actionable", () => {
  assert.equal(run(["name", "nationality", "email"]).level, "Caution");
  assert.equal(run(["iban"]).level, "Moderate");
  assert.equal(run(["password"]).level, "High");
  assert.equal(run(["email", "password"]).level, "Priority");
  assert.equal(run(["email"], ["password"]).level, "High");
  assert.equal(
    run(["email", "password"], [], { secured: true }).level,
    "Moderate",
  );
  const p = run(["password"], [], { secured: true, reuse: true });
  assert.equal(p.level, "Priority");
  assert.ok(
    !keys(p).includes("password") &&
      keys(p).includes("reuse") &&
      keys(p).includes("session"),
  );
  assert.ok(!keys(run(["iban"])).includes("card"));
});
test("catalogue is localized, complete, ordered and deduplicated", () => {
  const ids = taxonomy.map((x) => x.id);
  for (const en of [true, false]) {
    const actions = assess(
      en,
      ids.filter((x) => x !== "name"),
      ["name"],
      { ...clean, reuse: true, fraud: true },
    ).actions;
    assert.deepEqual(
      actions.map((a) => a.id),
      "respond scope card password reuse session bank phone clarify mfa identity records privacy follow reimbursements statement phishing".split(
        " ",
      ),
    );
    assert.equal(new Set(actions.map((x) => x.id)).size, actions.length);
    assert.deepEqual(
      [...new Set(actions.map((x) => x.priority))],
      en
        ? [
            "Immediately",
            "Within 24 hours",
            "Within 7 days",
            "Within 30 days",
            "Ongoing",
          ]
        : [
            "Immédiatement",
            "Sous 24 h",
            "Sous 7 jours",
            "Sous 30 jours",
            "En continu",
          ],
    );
    for (const a of actions) {
      assert.equal(Object.keys(a).length, 9);
      assert.ok(Object.values(a).every(Boolean));
      assert.equal(new URL(a.source).protocol, "https:");
    }
  }
});
