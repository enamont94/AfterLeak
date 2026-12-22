import { test } from "node:test";
import assert from "node:assert/strict";
import { assess } from "../risk.ts";
import { catalogue, horizons, sources } from "../remediation.ts";
import { allLetters } from "../lib/letters.ts";
import { taxonomy } from "../taxonomy.ts";
const clean = {
  fraud: false,
  reuse: false,
  secured: false,
  phished: false,
  country: "FR",
};
const run = (ids, maybe = [], ctx = {}, en = true, origin) =>
  assess(en, ids, maybe, { ...clean, ...ctx }, origin);
const keys = (plan) => plan.actions.map((a) => a.id);
const risks = (plan) =>
  Object.fromEntries(plan.risks.map((r) => [r.id, r.rank]));

test("no data gives a general plan without claiming exposure", () => {
  const plan = run([]);
  assert.equal(plan.level, "Information");
  assert.equal(plan.risks.length, 0);
  assert.deepEqual(keys(plan), ["scope", "clarify", "follow", "phishing"]);
  assert.equal(keys(run([], [], { fraud: true }))[0], "respond");
});
test("every category yields an explained risk linked to real actions", () => {
  for (const { id } of taxonomy)
    for (const en of [true, false])
      for (const [sure, maybe] of [
        [[id], []],
        [[], [id]],
      ]) {
        const plan = run(sure, maybe, {}, en);
        assert.ok(plan.risks.length, id);
        for (const risk of plan.risks) {
          assert.ok(risk.title && risk.why && risk.triggers.length, id);
          assert.ok(risk.actions.length, id + " " + risk.id);
          assert.ok(risk.actions.every((a) => keys(plan).includes(a)));
          assert.equal(risk.uncertain, maybe.length > 0);
        }
        if (maybe.length) assert.ok(keys(plan).includes("clarify"));
      }
});
test("a possible exposure never outranks the same confirmed exposure", () => {
  for (const { id } of taxonomy) {
    const sure = risks(run([id])),
      maybe = risks(run([], [id]));
    for (const [risk, rank] of Object.entries(maybe))
      assert.ok(rank >= 1 && rank <= sure[risk], id + " " + risk);
  }
});
test("combinations required by the specification raise the right risk", () => {
  for (const [ids, risk, minimum] of [
    [["email", "password"], "account-takeover", 3],
    [["phone", "name"], "vishing", 1],
    [["iban", "name"], "bank-fraud", 2],
    [["name", "proof"], "identity-theft", 2],
    [["address", "family"], "privacy", 3],
    [["username", "employer"], "social-engineering", 1],
    [["phone", "iban"], "vishing", 3],
  ])
    assert.ok(
      risks(run(ids))[risk] >= minimum,
      ids + " " + risk + " " + risks(run(ids))[risk],
    );
});
test("reuse, changed passwords and fraud change priorities", () => {
  const reuse = run(["password"], [], { secured: true, reuse: true });
  assert.equal(risks(reuse)["credential-stuffing"], 4);
  assert.ok(!keys(reuse).includes("password") && keys(reuse).includes("reuse"));
  assert.ok(keys(reuse).includes("session"));
  assert.equal(run(["email"], [], { fraud: true }).rank, 4);
  assert.ok(!keys(run(["iban"])).includes("card"));
});
test("no wording presents the level as a probability", () => {
  const text = JSON.stringify([
    run(taxonomy.map((x) => x.id)).risks,
    run(
      taxonomy.map((x) => x.id),
      [],
      {},
      false,
    ).risks,
  ]);
  assert.doesNotMatch(text, /\d+ ?%|probabilit/i);
});
test("remediation catalogue is complete, ordered and sourced", () => {
  assert.equal(new Set(catalogue.map((a) => a.id)).size, catalogue.length);
  for (const [url, checked] of Object.values(sources)) {
    assert.equal(new URL(url).protocol, "https:");
    assert.match(checked, /^20\d\d-\d\d-\d\d$/);
  }
  const letters = allLetters(true).map((l) => l.id);
  for (const en of [true, false])
    for (const context of [
      clean,
      { ...clean, fraud: true, reuse: true, phished: true },
      { ...clean, country: "US" },
    ]) {
      const { actions } = assess(
        en,
        taxonomy.map((x) => x.id),
        [],
        context,
      );
      assert.deepEqual(
        actions.map((a) => a.when),
        actions.map((a) => a.when).toSorted((a, b) => a - b),
      );
      for (const a of actions) {
        for (const field of "title reason verify limits jurisdiction category source".split(
          " ",
        ))
          assert.ok(a[field], a.id + " " + field);
        assert.ok(a.steps.length && a.steps.every(Boolean), a.id);
        assert.equal(a.priority, horizons[a.when][en ? 1 : 0]);
        if (a.letter) assert.ok(letters.includes(a.letter), a.letter);
      }
    }
});
test("nothing promises that a risk disappears", () => {
  const all = JSON.stringify(catalogue.map((c) => [c.title, c.why, c.limits]));
  assert.doesNotMatch(all, /sans aucun risque|risk[- ]free|100 ?%|élimine/i);
});
test("letters keep visible placeholders and cite an official source", () => {
  for (const en of [true, false])
    for (const l of allLetters(en)) {
      assert.match(l.body, /\[[^\]]+\]/);
      assert.match(new URL(l.source).hostname, /(cnil|economie\.gouv)\.fr$/);
    }
});

test("the first action fits the situation", () => {
  const from = (o) => ({
    unresolved: false,
    notice: true,
    suspect: false,
    ...o,
  });
  // Confirmed technical exposure comes before checking the notice.
  assert.equal(keys(run(["card", "cvv"]))[0], "card");
  assert.equal(keys(run(["password"]))[0], "password");
  // Nothing to check at the source when there is no message.
  assert.ok(
    !keys(run(["iban"], [], {}, true, from({ notice: false }))).includes(
      "scope",
    ),
  );
  // A likely scam is checked first, unless the person already answered it.
  const suspect = from({ suspect: true });
  assert.equal(keys(run(["card"], [], {}, true, suspect))[0], "scope");
  const answered = run([], [], { phished: true }, true, suspect);
  assert.equal(keys(answered)[0], "phished");
  assert.equal(answered.rank, 4);
  // An unresolved item always leads to a question.
  assert.ok(
    keys(run(["iban"], [], {}, true, from({ unresolved: true }))).includes(
      "clarify",
    ),
  );
});
test("procedures follow the country", () => {
  const ids = ["ssn", "iban", "name"];
  const at = (country) => keys(run(ids, [], { country, fraud: true }));
  assert.ok(at("FR").includes("ficoba") && !at("FR").includes("freeze"));
  assert.ok(at("US").includes("freeze"));
  for (const only of ["ficoba", "reimbursements", "bank-list"])
    assert.ok(!at("US").includes(only), only);
  assert.ok(at("EU").includes("bank-list") && !at("EU").includes("ficoba"));
});
test("weak data does not trigger strong levels", () => {
  assert.ok(run(["bic"]).rank <= 1);
  assert.ok(run(["cvv"]).rank <= 1);
  assert.ok(run(["cardpartial"]).rank <= 1);
  assert.ok(!keys(run(["cardpartial"])).includes("card"));
  assert.ok(risks(run(["intimate", "email"])).extortion >= 2);
});
