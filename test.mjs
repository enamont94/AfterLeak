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
