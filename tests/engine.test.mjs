import test from "node:test";
import assert from "node:assert/strict";
import { analyze, taxonomy } from "../engine.ts";
const C = "CONFIRMED_EXPOSURE",
  P = "POSSIBLE_EXPOSURE",
  X = "EXPLICITLY_EXCLUDED",
  U = "UNKNOWN",
  D = "CONTRADICTORY_INFORMATION";
const statuses = (s) =>
  Object.fromEntries(analyze(s).map((f) => [f.id, f.status]));
for (const [s, expected] of [
  ["Les mots de passe n'ont pas été compromis.", { password: X }],
  ["Vos coordonnées bancaires pourraient avoir été consultées.", { bank: P }],
  [
    "Seuls votre nom et votre adresse électronique sont concernés.",
    { name: C, email: C },
  ],
  [
    "Votre IBAN a été exposé mais les données de carte bancaire ne sont pas concernées.",
    { iban: C, card: X },
  ],
  [
    "Par précaution, nous vous recommandons de modifier votre mot de passe.",
    { password: U },
  ],
  [
    "The stolen records include phone numbers but exclude card numbers.",
    { phone: C, card: X },
  ],
  [
    "Your password was not exposed. Someone stole your password.",
    { password: D },
  ],
  [
    "Vos mots de passe n’ont pas été chiffrés et ont été volés.",
    { password: C },
  ],
  [
    "Your password hash may have been stolen. No plaintext password was exposed.",
    { hash: P, password: X },
  ],
  [
    "Risques à vérifier : e‐mail, identifiant d'appareil et numéro de carte",
    { email: U, device: U, card: U },
  ],
  ["We cannot rule out exposure of your passport.", { passport: P }],
  ["Ni le CVV ni l’IBAN ne sont concernés.", { cvv: X, iban: X }],
  [
    "Vos données n’ont pas été exposées sauf votre adresse électronique.",
    { email: C },
  ],
  [
    "Nous n’avons aucune preuve de fuite de votre adresse électronique.",
    { email: U },
  ],
  ["Changement de service prévu mardi", {}],
  [
    "Données affectées :\n- Adresse IP\n- e-mail\n- Numéro de téléphone",
    { ip: C, email: C, phone: C },
  ],
  [
    "Your medical records were accessed. Vos données de santé restent protégées.",
    { health: D },
  ],
  [
    "Exposed fields: IBAN, debit card numbers, CVV. Expiry date remains protected.",
    { iban: C, card: C, cvv: C, expiry: X },
  ],
  [
    "Your email address may be affected but your social security number was not compromised.",
    { email: P, ssn: X },
  ],
  [
    "Confidentialité : les données de santé ont été dérobées ; vos empreintes de mots de passe sont intactes.",
    { health: C, hash: X },
  ],
])
  test(s, () => assert.deepEqual(statuses(s), expected));
test("Bilingual taxonomy labels are individually recognized exactly once", () => {
  assert.equal(new Set(taxonomy.map((x) => x.id)).size, taxonomy.length);
  for (const { id, en, fr } of taxonomy)
    for (const label of [en, fr])
      assert.deepEqual(
        analyze(label).map((x) => x.id),
        [id],
      );
});
test("Bounded original snippets and explicit reasons", () => {
  const sample =
    " ".repeat(100) +
    "mot ".repeat(5200) +
    "  ".repeat(1200) +
    "Votre ADRESSE ÉLECTRONIQUE a été publiée.";
  const [finding] = analyze(sample);
  assert.ok(finding.evidence.includes("ADRESSE ÉLECTRONIQUE"));
  assert.ok(sample.includes(finding.evidence));
  assert.ok(finding.evidence.length <= 200);
  assert.ok(finding.reason && finding.reasonEn);
  assert.equal(finding.ruleId, "AL3-event-email");
});
test("qualitative confidence and two contradictory snippets", () => {
  const [f] = analyze("Your IBAN was stolen. Votre IBAN reste protégé.");
  assert.equal(f.confidence, "low");
  assert.ok(f.evidence.includes("stolen") && f.evidence.includes("protégé"));
  assert.equal(analyze("IBAN may have leaked")[0].confidence, "medium");
});
test("absence of protection is not an exclusion", () => {
  assert.deepEqual(
    statuses("Les identifiants n'étaient pas protégés et ont été exposés."),
    { username: C },
  );
  assert.deepEqual(statuses("Not all password hashes were protected."), {
    hash: U,
  });
});
test("Consent modifiers and a missing safeguard do not mean the data was safe", () => {
  assert.deepEqual(statuses("L'IBAN a été publié sans consentement."), {
    iban: C,
  });
  assert.deepEqual(statuses("Passwords were not protected."), { password: U });
  assert.deepEqual(
    statuses("Les dossiers médicaux ont été extraits sans les autres données."),
    { health: C },
  );
  assert.deepEqual(
    statuses("Le fichier ne contient pas votre date de naissance."),
    { birthdate: X },
  );
});
test("Visibility needs a context and the act of sending is not itself a breach", () => {
  assert.deepEqual(statuses("The phone number is visible."), { phone: U });
  assert.deepEqual(
    statuses("Certains visiteurs ont vu un IBAN rendu public."),
    { iban: C },
  );
  assert.deepEqual(
    statuses("Others could see email addresses without permission."),
    { email: C },
  );
  assert.deepEqual(statuses("A supplier may have seen your access token."), {
    token: P,
  });
  assert.deepEqual(
    statuses("We were unable to rule out disclosure of your IBAN."),
    { iban: P },
  );
  assert.deepEqual(statuses("We can now rule out exposure of your passport."), {
    passport: X,
  });
});
test("list context stops at a separate sentence, confidence never rises on a generic reminder", () => {
  const mixed =
    "Compromised data\n- IBAN\nWe recommend that you reset your password.";
  assert.deepEqual(statuses(mixed), { iban: C, password: U });
  assert.deepEqual(statuses("IBAN exposed. IBAN possibly stolen."), {
    iban: C,
  });
  assert.deepEqual(
    statuses("Email exposed. Email not exposed. Email was leaked."),
    { email: D },
  );
  assert.deepEqual(statuses("🇫🇷\n \n.\nA\nPhone number?"), { phone: U });
  assert.deepEqual(statuses("The access token is not included."), { token: X });
});
test("A service name or portal adjective cannot exclude exposure", () => {
  assert.equal(
    analyze("Your passport is held in our secure portal.")[0].status,
    U,
  );
  assert.equal(analyze("The secure portal leaked your password.")[0].status, C);
  assert.equal(
    analyze("Our portal did not affect phone numbers.")[0].status,
    "EXPLICITLY_EXCLUDED",
  );
  assert.deepEqual(
    analyze("Le nom de votre employeur a été divulgué.").map((x) => x.id),
    ["employer"],
  );
});
