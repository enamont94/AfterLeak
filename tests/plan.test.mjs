import { test } from "node:test";
import assert from "node:assert/strict";
import { displayName, report } from "../plan.ts";
const rows = [
  {
    checked: true,
    priority: "Maintenant",
    title: "Mots de passe",
    action: "A",
  },
  { checked: false, priority: "Sous 24 h", title: "Banque", action: "B" },
];
test("report lists progress and every action, never the person's name", () => {
  const body = report(false, rows);
  assert.ok(body.includes("(1/2)") && body.includes("[x] Maintenant"));
  assert.ok(rows.every((r) => body.includes(r.action)));
  assert.match(report(true, rows), /does not confirm a breach/);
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
