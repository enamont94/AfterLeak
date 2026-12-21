import { test } from "node:test";
import assert from "node:assert/strict";
import { detect } from "./rules.ts";
for (const [text, expected] of [
  ["IBAN, RIB et coordonnées bancaires", [0]],
  ["Téléphone, prénom et adresse e-mail", [5, 6]],
  ["passwords, passport and health records", [1, 2, 3, 4]],
  ["No passwords were leaked", [1, 2]],
  ["unknown", []],
  ["SESSION token", [2]],
  ["carte bancaire et sécurité sociale", [0, 3]],
])
  test(text, () => assert.deepEqual(detect(text), expected));
import { draft, report, planRows, displayName } from "./plan.ts";
test("web and email use the same unique priorities and progress", () => {
  const rows = planRows(false, [6, 1, 1, 0], [1]);
  assert.deepEqual(
    rows.map((x) => x.id),
    [-1, 0, 1, 6],
  );
  const { body } = report(false, rows, "Anaïs");
  assert.ok(
    body.includes("Bonjour Anaïs,") &&
      body.includes("[x] Maintenant · Mots de passe"),
  );
  assert.ok(rows.every((r) => body.includes(r.action)));
});
test("no recipient required and no injected mail headers", () => {
  for (const input of [
    "a@example.org?bcc=z@example.org",
    "foo%0d%0a@example.org",
    "a@b.fr,c@b.fr",
    "x@y.fr\nBcc:x@y.fr",
  ])
    assert.equal(draft(input, "", ""), null);
  const url = new URL(draft("", "é", "a&bcc=x\nOK"));
  assert.equal(url.searchParams.get("body"), "a&bcc=x\r\nOK");
  assert.ok(!url.searchParams.has("bcc"));
  assert.equal(displayName("A\r\n<b>"), "Ab");
});
test("general plan and English draft", () => {
  const rows = planRows(true, [], []);
  assert.equal(rows.length, 4);
  assert.ok(report(true, rows, "").body.startsWith("Hello,"));
  assert.ok(draft("test+plan@example.org", "Plan", "OK"));
});
test("banking example yields three matches and four checklist actions", () => {
  for (const notice of [
    "IBAN, adresse e-mail et numéro de téléphone",
    "IBAN, email address and phone number",
  ]) {
    const ids = detect(notice);
    assert.deepEqual(ids, [0, 5, 6]);
    assert.equal(planRows(false, ids, []).length, 4);
  }
});
test("identity example still requires human review", () => {
  assert.deepEqual(
    detect("passeport, date de naissance. Vos mots de passe restent protégés."),
    [1, 2, 3],
  );
  assert.deepEqual(
    detect("passport, date of birth. Your passwords remain protected."),
    [1, 2, 3],
  );
});
