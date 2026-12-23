import { test } from "node:test";
import assert from "node:assert/strict";
import { assess } from "../risk.ts";
import { backed, catalogue, horizons, sources } from "../remediation.ts";
import { definitions } from "../definitions.ts";
import { laws } from "../lib/law.ts";
import { allLetters } from "../lib/letters.ts";
import { situationOf, situations } from "../lib/situation.ts";
import { taxonomy } from "../taxonomy.ts";
import { frequent, usual } from "../lib/common.ts";
const clean = {
  fraud: false,
  reuse: false,
  secured: false,
  phished: false,
  blocked: false,
  mfa: false,
  age: "",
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
test("an exposed password always calls for a change wherever it is used", () => {
  for (const id of ["password", "hash"])
    for (const possible of [false, true]) {
      const plan = possible ? run([], [id]) : run([id]);
      const reuse = plan.actions.find((a) => a.id === "reuse");
      assert.ok(reuse, id + " without the optional box");
      assert.equal(reuse.when, 0);
      assert.match(reuse.action, /même mot de passe|same password/);
      assert.ok(keys(plan).includes("password") && keys(plan).includes("mfa"));
      assert.equal(reuse.backing, "read");
    }
  assert.ok(!keys(run(["email"])).includes("reuse"));
  assert.match(
    run(["password"], [], { reuse: true }).actions.find((a) => a.id === "reuse")
      .action,
    /^(?!.*(?:Cochez cette action|Tick this action))/,
  );
});
test("not knowing asks the organization and clears nothing", () => {
  assert.ok(!keys(run(["iban"])).includes("clarify"));
  const unsure = run(["iban"], [], { unsure: true });
  assert.ok(keys(unsure).includes("clarify"));
  assert.deepEqual(
    keys(unsure).filter((k) => k !== "clarify"),
    keys(run(["iban"])),
  );
  const known = {
    purpose: "incident",
    suspect: false,
    confirmed: [],
    possible: [],
    conflicting: [],
    excluded: ["card"],
    unknown: [],
  };
  assert.equal(situationOf(known), "excluded");
  assert.equal(situationOf({ ...known, unsure: true }), "unclear");
});
test("the 19 usual items are existing categories, listed once", () => {
  const ids = [...usual, ...frequent];
  assert.equal(ids.length, 19);
  assert.equal(new Set(ids).size, 19);
  assert.ok(ids.every((id) => taxonomy.some((x) => x.id === id)));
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
test("letters claim no right, deadline or breach that is not established", () => {
  for (const en of [true, false])
    for (const law of Object.keys(laws))
      for (const s of Object.keys(situations))
        for (const l of allLetters(en, law, s)) {
          assert.match(l.body, /\[[^\]]+\]/);
          assert.ok(!/undefined/.test(l.body + l.when), l.id + law);
          // French law never follows from the language of the interface.
          if (law !== "FR")
            assert.doesNotMatch(l.body, /L\. 133|CNIL|code monétaire/, law);
          if (!["FR", "EU", "UK"].includes(law))
            assert.doesNotMatch(l.body, /GDPR|RGPD/, law);
          if (law === "XX")
            assert.doesNotMatch(l.body, /article|section|\d+ (?:jours|days)/i);
          if (s !== "reported" && s !== "excluded")
            assert.doesNotMatch(
              l.body,
              /informé\(e\) le \[DATE\] d’une violation|was informed of a data breach|were involved in a data breach/,
              l.id + s,
            );
        }
  for (const { references } of Object.values(laws))
    for (const r of references)
      assert.match(
        new URL(r.url).hostname,
        /(?:cnil\.fr|legifrance\.gouv\.fr|service-public\.gouv\.fr|europa\.eu|gov\.uk|ico\.org\.uk|\.gov|gc\.ca|canada\.ca|admin\.ch)$/,
      );
});

test("the first action fits the situation", () => {
  const from = (o) => ({
    unresolved: false,
    notice: true,
    suspect: false,
    ...o,
  });
  // Confirmed technical exposure comes before checking the notice.
  assert.equal(keys(run(["card", "cvv"]))[0], "card-block");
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
const protect = (watch, ctx = {}, en = true) =>
  run([], [], ctx, en, {
    unresolved: false,
    notice: false,
    suspect: false,
    purpose: "prevention",
    watch,
  });
test("prevention never treats anyone as the victim of a breach", () => {
  const incidentOnly =
    /respond|phished|scope|clarify|follow|^password$|reuse|session|^card$|totp|recovery|keys|statement|records|watch90/;
  for (const { id } of taxonomy)
    for (const country of ["FR", "UK", "US", "CA", "CH", "EU", "XX"]) {
      const plan = protect([id], { country });
      assert.ok(plan.rank <= 1, id);
      assert.ok(plan.actions.length >= 3, id);
      for (const key of keys(plan)) assert.doesNotMatch(key, incidentOnly, id);
      assert.ok(plan.risks.length && plan.risks.every((r) => !r.uncertain));
      assert.doesNotMatch(
        JSON.stringify(plan.actions),
        /has been exposed|was exposed|were exposed|your leaked/i,
      );
    }
  // Something abnormal still comes first, whatever the starting point.
  assert.equal(keys(protect(["iban"], { fraud: true }))[0], "respond");
});
test("a known password leads to replacing it, not to a compromised account", () => {
  const plan = run([], [], {}, true, {
    unresolved: false,
    notice: false,
    suspect: false,
    purpose: "password",
    watch: ["password"],
  });
  assert.equal(keys(plan)[0], "circulating");
  assert.deepEqual(Object.keys(risks(plan)), ["credential-stuffing"]);
});
test("each sign-in secret gets its own action", () => {
  for (const [id, wanted, never] of [
    ["otp", "code", /password|totp|keys|recovery|apps/],
    ["totp", "totp", /password|keys|recovery|apps/],
    ["recovery", "recovery", /password|totp|keys/],
    ["passkey", "passkey", /password|totp|keys/],
    ["session", "session", /password|totp|keys|apps/],
    ["token", "apps", /password|totp|keys/],
    ["refresh", "apps", /password|totp|keys/],
    ["apikey", "keys", /password|totp|recovery/],
    ["privatekey", "keys", /password|totp|recovery/],
    ["pin", "pin", /password|totp|keys/],
    ["question", "question", /password|totp|keys/],
    ["wallet", "wallet", /password|totp|keys/],
    ["hash", "password", /totp|keys|recovery/],
  ]) {
    const found = keys(run([id]));
    assert.ok(found.includes(wanted), id + " " + found);
    for (const key of found) assert.doesNotMatch(key, never, id);
  }
  // An expired code calls for no replacement.
  const old = run(["otp"], [], { age: "old" });
  assert.match(old.actions.find((a) => a.id === "code").action, /expired/);
  assert.ok(old.rank <= 1);
  assert.equal(risks(run(["password", "totp"]))["account-takeover"], 4);
  assert.equal(risks(run(["session", "email"]))["account-takeover"], 4);
  assert.equal(risks(run(["card", "pin"]))["card-fraud"], 4);
});
test("steps already taken are not asked again", () => {
  assert.ok(
    !keys(run(["card", "cvv"], [], { blocked: true })).includes("card-block"),
  );
  assert.ok(
    risks(run(["card", "cvv"], [], { blocked: true }))["card-fraud"] <= 1,
  );
  assert.ok(!keys(run(["password"], [], { mfa: true })).includes("mfa"));
});
test("every category is defined in both languages", () => {
  assert.deepEqual(
    Object.keys(definitions).sort(),
    taxonomy.map((c) => c.id).sort(),
  );
  for (const pair of Object.values(definitions))
    for (const text of pair) assert.ok(text.length > 10 && text.endsWith("."));
  assert.ok(taxonomy.length >= 80);
});
test("an advice never claims a source nobody could read", () => {
  const all = run(
    taxonomy.map((c) => c.id),
    [],
    { fraud: true, phished: true },
  ).actions;
  for (const a of all) {
    const line = backed(a, true);
    if (a.backing === "unread" || a.backing === "practice")
      assert.doesNotMatch(line, /\d{4}/, a.id);
    else assert.match(line, /read on \d{4}-\d\d-\d\d/, a.id);
  }
  assert.ok(all.some((a) => a.backing === "practice"));
});
test("every cited official page was opened and read", () => {
  const everything = taxonomy.map((c) => c.id);
  for (const country of ["FR", "EU", "UK", "US", "CA", "CH", "XX"])
    for (const purpose of ["incident", "prevention", "password"])
      for (const a of run(everything, [], {
        country,
        purpose,
        fraud: true,
        phished: true,
      }).actions)
        assert.notEqual(a.backing, "unread", `${country} ${a.id}`);
});
test("an exposed child’s data leads to a request made for the child", () => {
  const steps = (ids) =>
    run(ids)
      .actions.map((a) => a.action)
      .join(" ");
  assert.match(steps(["family"]), /child/);
  assert.doesNotMatch(steps(["health"]), /child/);
});
test("a direct debit can be disputed in writing, within the French deadlines", () => {
  const limits = run(["iban"], [], { country: "FR" }).actions.find(
    (a) => a.id === "statement",
  ).limits;
  assert.match(limits, /13 months/);
  assert.match(limits, /70 days/);
});
test("asking about a card and blocking it are two actions", () => {
  assert.ok(keys(run(["card"])).includes("card"));
  assert.ok(!keys(run(["card"])).includes("card-block"));
  assert.ok(keys(run(["card", "cvv"])).includes("card-block"));
  assert.ok(!keys(run(["card", "cvv"])).includes("card"));
});
test("blackmail always finds the advice not to pay", () => {
  for (const id of ["photo", "history", "evaluation", "intimate", "health"])
    assert.ok(keys(run([id])).includes("extortion"), id);
  assert.match(
    run([], [], { fraud: true }).actions.find((a) => a.id === "respond").action,
    /do not pay/,
  );
});
test("each account risk is explained by the facts that raise or lower it", () => {
  const risk = (plan, id) => plan.risks.find((r) => r.id === id);
  // Email and password together, and only together.
  const both = /exposed together/;
  assert.match(
    risk(run(["password", "email"]), "account-takeover").aggravators.join(),
    both,
  );
  for (const ids of [["password"], ["token", "email"]])
    assert.doesNotMatch(
      risk(run(ids), "account-takeover").aggravators.join(),
      both,
    );
  assert.doesNotMatch(
    risk(run(["password", "email"]), "credential-stuffing").aggravators.join(),
    both,
  );
  // Reuse: stated by the person, or still unknown.
  const plain = risk(run(["password"]), "credential-stuffing");
  assert.ok(plain.unknowns.length);
  const reused = risk(
    run(["password"], [], { reuse: true }),
    "credential-stuffing",
  );
  assert.equal(reused.unknowns.length, 0);
  assert.equal(reused.rank, 4);
  assert.match(reused.aggravators.join(), /reused this password/);
});
test("a password found in the public list is ranked by its reuse only", () => {
  const found = (ctx) =>
    risks(run([], [], ctx, true, { purpose: "password", watch: ["password"] }));
  assert.deepEqual(found({}), { "credential-stuffing": 2 });
  assert.deepEqual(found({ reuse: true }), { "credential-stuffing": 3 });
});
test("where to report appears for any abnormal sign, and only then", () => {
  const signs = [
    [{ fraud: true }, {}],
    [{ phished: true }, {}],
    [{}, { suspect: true }],
  ];
  const origin = { unresolved: false, notice: true, suspect: false };
  for (const [country, id, onSuspicion] of [
    ["UK", "report-uk", true],
    ["CH", "report-ch", true],
    ["US", "report-us", false],
  ]) {
    const has = (ctx, o) =>
      keys(
        run(["email"], [], { country, ...ctx }, true, { ...origin, ...o }),
      ).includes(id);
    assert.ok(!has({}, {}), id);
    for (const [ctx, o] of signs)
      assert.equal(has(ctx, o), !o.suspect || onSuspicion, id);
  }
});
test("prevention advice stays out of an incident, and the other way round", () => {
  const origin = (purpose) => ({
    unresolved: true,
    notice: true,
    suspect: false,
    purpose,
    watch: ["card", "passport"],
  });
  const incident = keys(run(["card", "passport"], [], {}, true, origin()));
  const calm = keys(run([], [], {}, true, origin("prevention")));
  const only = calm.filter((id) => !incident.includes(id));
  for (const id of ["unique", "bank-alerts", "copies", "less"].filter((x) =>
    catalogue.some((a) => a.id === x),
  ))
    assert.ok(only.includes(id), id);
  for (const id of ["scope", "clarify", "phished", "respond", "card"])
    assert.ok(!calm.includes(id), id);
  assert.ok(incident.includes("scope") && incident.includes("clarify"));
  // Something abnormal happened after all.
  const phished = keys(
    run([], [], { phished: true }, true, origin("prevention")),
  );
  assert.equal(phished[0], "phished");
  assert.ok(!phished.includes("respond"));
});
