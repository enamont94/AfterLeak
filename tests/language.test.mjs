import assert from "node:assert/strict";
import test from "node:test";
import { languageOf } from "../lib/language.ts";
test("a quote is announced in its own language, or in none when unsure", () => {
  assert.equal(languageOf("Votre IBAN a été copié."), "fr");
  assert.equal(languageOf("Your IBAN was copied."), "en");
  assert.equal(languageOf("IBAN"), undefined);
});
