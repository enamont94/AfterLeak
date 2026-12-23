import assert from "node:assert/strict";
import test from "node:test";
import {
  horizonsOf,
  links,
  lowered,
  related,
  urgent,
} from "../lib/dashboard.ts";
import { assess } from "../risk.ts";
import { taxonomy } from "../taxonomy.ts";

const calm = {
  fraud: false,
  reuse: false,
  secured: false,
  phished: false,
  blocked: false,
  mfa: false,
  age: "",
  country: "FR",
};
const from = { unresolved: false, notice: true, suspect: false };
const plan = (ids, context = {}) =>
  assess(false, ids, [], { ...calm, ...context }, from);

test("every link of the map comes from the plan", () => {
  const { risks, actions } = plan(["iban", "phone", "password", "email"]);
  const all = links(risks, actions);
  const known = new Set([
    ...risks.flatMap((r) => ["risk:" + r.id, "harm:" + r.id]),
    ...risks.flatMap((r) => r.ids.map((id) => "data:" + id)),
    ...actions.map((a) => "action:" + a.id),
  ]);
  for (const end of all.wires.flat()) assert.ok(known.has(end), end);
  const one = links(risks, actions, "iban");
  assert.ok(one.risks.length < risks.length);
  assert.ok(one.risks.every((r) => r.ids.includes("iban")));
  assert.deepEqual(
    one.actions.map((a) => a.id),
    related("iban", risks, actions).actions.map((a) => a.id),
  );
});
test("every category leads to a risk, a consequence and an action", () => {
  for (const { id } of taxonomy) {
    const { risks, actions } = plan([id]);
    const mine = related(id, risks, actions);
    assert.ok(mine.risks.length, id);
    assert.ok(
      mine.risks.every((r) => r.harm),
      id,
    );
    assert.ok(mine.actions.length, id);
  }
});
test("progress adds up", () => {
  const { actions } = plan(["iban", "password"]);
  const done = [actions[0].id, "gone-from-the-plan"];
  const rows = horizonsOf(actions, done);
  const sum = (k) => rows.reduce((n, r) => n + r[k], 0);
  assert.equal(sum("total"), actions.length);
  assert.equal(sum("done"), 1);
  assert.deepEqual(
    rows.map((r) => r.when),
    rows.map((r) => r.when).sort((a, b) => a - b),
  );
  assert.ok(urgent(actions, done).every((a) => a.when <= 1));
  assert.ok(!urgent(actions, done).some((a) => a.id === actions[0].id));
});
test("only a declared measure lowers a level", () => {
  const see = (ids, context) =>
    lowered(false, ids, [], { ...calm, ...context }, from);
  assert.deepEqual(see(["card", "cvv"], {}), []);
  const [card] = see(["card", "cvv"], { blocked: true });
  assert.equal(card.measure, "blocked");
  assert.notEqual(card.from, card.to);
  assert.deepEqual(see(["iban"], { blocked: true }), []);
  assert.deepEqual(
    lowered(
      false,
      [],
      [],
      { ...calm, blocked: true },
      {
        ...from,
        purpose: "prevention",
        watch: ["card"],
      },
    ),
    [],
  );
});
