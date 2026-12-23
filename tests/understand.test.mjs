import { test } from "node:test";
import assert from "node:assert/strict";
import { sort } from "../lib/document.ts";
import { judgeByRules } from "../lib/judge.ts";
import { spans } from "../lib/spans.ts";
import { role, twice, understand, weigh } from "../lib/understand.ts";

test("each sentence gets the role it plays", () => {
  for (const [text, expected] of [
    ["Votre nom et votre adresse ont été copiés.", "reported"],
    ["Your name and address were accessed.", "reported"],
    ["Votre mot de passe pourrait avoir été copié.", "possible"],
    ["Your passport may have been viewed.", "possible"],
    ["Aucun mot de passe n’a été volé.", "excluded"],
    ["No Social Security numbers were involved.", "excluded"],
    ["Les mots de passe sont hors de cause.", "excluded"],
    ["Contracts were taken, card numbers were not taken.", "mixed"],
    ["We recommend that you change your password.", "advice"],
    ["Nous vous rappelons de ne jamais communiquer votre code.", "advice"],
    ["Si vous aviez enregistré une carte, elle a été copiée.", "hypothesis"],
    ["Nous ne pouvons pas confirmer que votre IBAN a été lu.", "open"],
    ["And my IBAN?", "question"],
    ["The incident began in May.", "context"],
  ])
    assert.equal(role(text), expected, text);
});
test("a double denial never clears an item", () => {
  for (const text of [
    "There is no customer whose email address was not included in the file.",
    "Aucun client dont l’e-mail n’a pas été copié n’existe.",
    "It is not true that passwords were not taken.",
  ]) {
    assert.ok(twice.test(text), text);
    for (const p of judgeByRules(text))
      assert.notEqual(p.status, "EXPLICITLY_EXCLUDED", text);
  }
  assert.ok(!twice.test("No passwords were taken."));
});
test("an advice does not blur a clear statement on the same item", () => {
  const text =
    "Aucun mot de passe n’a été volé.\nNous vous rappelons de ne jamais communiquer votre mot de passe.";
  const all = spans(text).filter((s) => s.id === "password");
  assert.equal(all.length, 2);
  assert.deepEqual(weigh(text, all), [all[0]]);
  // Alone, the advice stays: it is the only mention.
  assert.equal(
    weigh("Never share your password.", spans("Never share your password."))
      .length,
    1,
  );
});
test("a dated correction turns the earlier statement into history", () => {
  const text =
    "In our first notice we said passwords were taken. Since then, the investigation has ended: no passwords were taken.";
  assert.equal(understand(text)[0].role, "history");
});
test("a claim beside an advice is not filed as general advice", () => {
  const text =
    "Your credit card information was not involved. Review your card statements.";
  assert.ok(sort(text).reported.some((s) => s.id === "card"));
});
test("reading stays quick on a hostile text", () => {
  const start = performance.now();
  for (const unit of ["n'a pas ", "no who ", "aucun qui ", "not not ", "was "])
    understand(unit.repeat(8000));
  assert.ok(performance.now() - start < 4000);
});
