// Inputs built to hide a warning, freeze the page or break a screen.
import assert from "node:assert/strict";
import test from "node:test";
import { analyse } from "../lib/analysis.ts";
import { inspect } from "../lib/authenticity.ts";
import { parseEml } from "../lib/eml.ts";
import { mapClasses } from "../providers/hibp.ts";

const mail = (body, subject = "Info") =>
  parseEml(
    new TextEncoder().encode(
      `From: Banque <a@b.fr>\r\nSubject: ${subject}\r\nContent-Type: text/html; charset=utf-8\r\n\r\n${body}`,
    ),
  );
const bad = '<a href="https://xn--bnque-6ta.fr/x">https://b.fr</a>';
const signals = (m) => inspect(m.text, m).map((s) => s.id);
const links = (n) =>
  Array.from(
    { length: n },
    (_, i) => `<a href="https://b.fr/${i}">n ${i}</a>`,
  ).join("");
/** Generous: shared CI machines are slow. The unfixed code took 4 to 15 s. */
const quick = (run, limit = 2000) => {
  const start = performance.now();
  const out = run();
  const spent = performance.now() - start;
  assert.ok(spent < limit, Math.round(spent) + " ms");
  return out;
};

test("harmless links cannot push a deceptive one out of sight", () => {
  const same = '<a href="https://b.fr/a">Site</a>'.repeat(3000);
  assert.ok(signals(mail(same + bad)).includes("link-odd"));
  assert.ok(signals(mail(links(500) + bad)).includes("link-mismatch"));
  // More than any real message: the padding itself is the sign.
  assert.ok(signals(quick(() => mail(links(5000)))).includes("link-odd"));
});
test("an endless link label or header does not freeze the reading", () => {
  const label = `<a href="https://xn--bnque-6ta.fr">${"a".repeat(200000)}</a>`;
  assert.ok(quick(() => signals(mail(label))).includes("link-odd"));
  quick(() => mail("Bonjour", "=?a?b??=".repeat(400000)));
});
test("every kind of line ending reads the same, and as fast", () => {
  const notice = [
    "Données concernées :",
    "- votre IBAN",
    "- votre nom",
    "Vos mots de passe ne sont pas concernés.",
  ];
  const read = (text) =>
    analyse({ text }).proposals.map((p) => [p.id, p.status, p.check]);
  const expected = read(notice.join("\n"));
  assert.equal(expected.length, 3);
  for (const end of ["\r\n", "\r", "\u2028", "\u2029"])
    assert.deepEqual(read(notice.join(end)), expected, JSON.stringify(end));
  for (const end of ["\u2028", "\r", "\u2029"])
    quick(() => read("votre iban ".repeat(2700) + end));
  quick(() => read("précédent".repeat(3300) + "İ"));
});
test("a hostile breach list cannot name an inherited property", () => {
  const classes = ["constructor", "__proto__", "toString", "Passwords"];
  assert.deepEqual(mapClasses({ classes }), {
    ids: ["password"],
    other: classes.slice(0, 3),
  });
});
