import { test } from "node:test";
import assert from "node:assert/strict";
import { displayName, draft, report } from "../plan.ts";
const rows = [
  {
    checked: true,
    priority: "Maintenant",
    title: "Mots de passe",
    action: "A",
  },
  { checked: false, priority: "Sous 24 h", title: "Banque", action: "B" },
];
test("report lists progress and every action", () => {
  const { body } = report(false, rows, "Anaïs");
  assert.ok(body.startsWith("Bonjour Anaïs,"));
  assert.ok(body.includes("(1/2)") && body.includes("[x] Maintenant"));
  assert.ok(rows.every((r) => body.includes(r.action)));
  assert.ok(report(true, rows, "").body.startsWith("Hello,"));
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
  assert.ok(draft("test+plan@example.org", "Plan", "OK"));
  assert.equal(displayName("A\r\n<b>"), "Ab");
});
test("the text file holds what the PDF shows", async () => {
  const { details } = await import("../plan.ts");
  const text = details(true, {
    date: "1 January 2027",
    country: "France",
    groups: [
      { label: "Reported", names: "IBAN" },
      { label: "Excluded", names: "" },
    ],
    risks: ["Bank fraud (High)"],
    actions: [
      {
        title: "Check your account",
        limits: "Banks differ.",
        source: "https://example.org",
        checkedOn: "2026-12-23",
        backing: "read",
      },
    ],
  });
  for (const part of [
    "1 January 2027",
    "France",
    "Reported: IBAN",
    "Excluded: None",
    "Bank fraud",
    "Banks differ.",
    "https://example.org (page read on 2026-12-23)",
    "not therefore safe",
  ])
    assert.ok(text.includes(part), part);
});
