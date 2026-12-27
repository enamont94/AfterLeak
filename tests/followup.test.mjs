import assert from "node:assert/strict";
import test from "node:test";
import { because } from "../lib/because.ts";
import { judgeByRules } from "../lib/judge.ts";
import { reminders } from "../lib/calendar.ts";
import { quotable } from "../lib/impostor.ts";
import { assess } from "../risk.ts";
import { taxonomy } from "../taxonomy.ts";

const calm = {
  fraud: false,
  reuse: false,
  secured: false,
  phished: false,
  blocked: false,
  mfa: false,
  unsure: false,
  age: "",
  country: "FR",
};
const from = { unresolved: false, notice: true, suspect: false };
const plan = (sure, context = {}, origin = {}, maybe = []) => {
  const c = { ...calm, ...context },
    o = { ...from, ...origin };
  const { actions } = assess(false, sure, maybe, c, o);
  return {
    actions,
    ids: actions.map((a) => a.id),
    why: because(actions, sure, maybe, c, o),
  };
};

test("what is exposed comes before what is only uncertain", () => {
  // The letter that broke 0.9: "your password and card were not affected",
  // left unanswered, put "change your password everywhere" first.
  const doubt = { unresolved: true, unknown: ["password", "card"] };
  const { ids, actions } = plan(["iban", "phone"], {}, doubt);
  assert.equal(ids[0], "bank");
  assert.ok(ids.indexOf("doubt") > ids.indexOf("bank"));
  // Later, never lost, never postponed to another day.
  assert.equal(actions.find((a) => a.id === "doubt").when, 0);
  assert.equal(plan([], {}, doubt).ids[0], "doubt");
  // Money leaving, then a reply to a scam, still come first.
  assert.equal(plan(["iban"], { fraud: true }, doubt).ids[0], "respond");
  assert.equal(plan(["iban"], { phished: true }, doubt).ids[0], "phished");
});
test("a question left open is said, an honest 'I cannot tell' is not", () => {
  const origin = { unresolved: true, unknown: ["password"] };
  const steps = (o) =>
    plan(["iban"], {}, o).actions.find((a) => a.id === "doubt").steps;
  assert.match(
    steps({ ...origin, unanswered: ["password"] })[0],
    /sans réponse/,
  );
  assert.doesNotMatch(steps(origin).join(" "), /sans réponse/);
});
test("each action names what put it in the plan", () => {
  const { why } = plan(["iban", "phone", "password"], { reuse: true });
  assert.deepEqual(why.get("bank").data, ["iban"]);
  assert.deepEqual(why.get("password").data, ["password"]);
  // Two items are needed together for this one.
  assert.ok(why.get("phone").data.includes("phone"));
  // Given to everyone: no data is blamed.
  assert.deepEqual(why.get("phishing"), { data: [], facts: [] });
  assert.deepEqual(plan([], { fraud: true }).why.get("respond").facts, [
    "fraud",
  ]);
  for (const { id } of taxonomy) {
    const { actions, why } = plan([id]);
    for (const a of actions)
      assert.ok(
        why.get(a.id).data.every((x) => x === id),
        id + " " + a.id,
      );
  }
});
test("fraud on a card: block it, then report it on Perceval in France", () => {
  const steps = (country) =>
    plan([], { fraud: true, country }).actions[0].steps.join(" ");
  assert.match(steps("FR"), /opposition tout de suite.*Perceval/);
  assert.match(steps("US"), /opposition tout de suite/);
  assert.doesNotMatch(steps("US"), /Perceval/);
});
test("time frames rank, they never state a number of days", () => {
  const { actions } = plan(["iban", "passport", "ssn", "password"]);
  for (const a of actions) assert.doesNotMatch(a.priority, /\d/);
});
test("reminders are neutral, valid and never in the past", () => {
  const now = new Date("2027-01-10T10:00:00Z");
  const { file, dates } = reminders(false, "2027-01-01T08:00:00Z", now);
  assert.equal(dates.length, 2);
  assert.match(file, /DTSTART;VALUE=DATE:20270131\r\n/);
  assert.match(file, /DTSTART;VALUE=DATE:20270401\r\n/);
  assert.match(file, /BEGIN:VALARM/);
  for (const line of file.split("\r\n"))
    assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(!/[^\r]\n/.test(file));
  const text = file.replace(/\r\n /g, "");
  assert.match(text, /pas un délai légal/);
  // A shared calendar must not reveal what happened.
  assert.doesNotMatch(text, /fuite|IBAN|banque|mot de passe|incident/i);
  const uids = [...text.matchAll(/UID:(.+)/g)].map((m) => m[1]);
  assert.equal(new Set(uids).size, 2);
  // The same case gives the same reminders: importing twice does not double.
  assert.deepEqual(
    [
      ...reminders(true, "2027-01-01T08:00:00Z", now).file.matchAll(
        /UID:(.+)/g,
      ),
    ].map((m) => m[1]),
    uids,
  );
  assert.equal(
    reminders(true, "2027-01-01T08:00:00Z", new Date("2027-03-01")).dates
      .length,
    1,
  );
});
test("the caller's card quotes details, never secrets", () => {
  assert.deepEqual(quotable(false, ["password", "otp", "cvv"]), []);
  assert.equal(quotable(true, ["iban", "password"]).length, 1);
});

// Found by the contradictory audit: caution about calls had passed in front.
test("a password or card in doubt comes before caution about calls", () => {
  for (const id of ["password", "hash", "card", "cvv", "session"]) {
    const { actions } = assess(
      false,
      ["email"],
      [],
      { ...calm, reuse: true },
      { notice: true, unresolved: true, unknown: [id], purpose: "incident" },
    );
    const at = (x) => actions.findIndex((a) => a.id === x);
    assert.ok(at("doubt") >= 0 && at("doubt") < at("phishing"), id);
  }
});

// From the technical audit of version 0.8.0 (cases S41 and A17-D6).
test("what only a doubtful message claims waits until it is checked", () => {
  const { actions } = assess(false, ["card", "cvv", "password"], [], calm, {
    ...from,
    suspect: true,
    purpose: "incident",
  });
  const now = actions.filter((a) => a.when === 0).map((a) => a.id);
  assert.deepEqual(now, ["scope", "phishing"]);
  assert.ok(actions.some((a) => a.id === "password"));
});
test("data that was not spared is never read as spared", () => {
  for (const [text, id] of [
    ["Your bank details were not spared in the leak.", "bank"],
    ["Votre IBAN n'a pas été épargné par la fuite.", "iban"],
  ])
    assert.notEqual(
      judgeByRules(text).find((f) => f.id === id)?.status,
      "EXPLICITLY_EXCLUDED",
      text,
    );
  const two = judgeByRules(
    "Your email was not spared, but your password was not taken.",
  );
  assert.notEqual(
    two.find((f) => f.id === "password")?.status,
    "CONFIRMED_EXPOSURE",
  );
});
