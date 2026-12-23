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
  assert.ok(sample.replace(/ +/g, " ").includes(finding.evidence));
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
test("denying misuse never clears data that was taken", () => {
  for (const [text, expected] of [
    [
      "Nous n’avons pas d’indication que votre numéro de sécurité sociale, présent dans le fichier dérobé, ait été utilisé.",
      { ssn: C },
    ],
    [
      "Your passwords were encrypted and therefore not readable, but the encrypted file was taken.",
      { password: C },
    ],
    [
      "We have no evidence that your SSN or bank account number has been misused, although both were contained in files copied by the attacker.",
      { ssn: C, bank: C },
    ],
    [
      "Nous n’avons aucune preuve d’une utilisation frauduleuse de votre IBAN, qui figurait dans les fichiers volés.",
      { iban: C },
    ],
    [
      "À ce jour, aucune utilisation frauduleuse de votre IBAN n’a été constatée.",
      { iban: U },
    ],
    [
      "A hacker stole your email. Your password was not used.",
      { email: C, password: U },
    ],
    [
      "Vos trajets et leur géolocalisation ont été exposés sur un serveur accessible sans authentification.",
      { location: C },
    ],
    [
      "It is not the case that your phone number escaped this incident.",
      { phone: C },
    ],
  ])
    assert.deepEqual(statuses(text), expected, text);
});
test("service names are not data; a partial card number is not a full one", () => {
  assert.deepEqual(
    statuses(
      "Following the T-Mobile data breach, your email address was stolen.",
    ),
    { email: C },
  );
  assert.deepEqual(
    statuses("Free Mobile a été victime d’une cyberattaque."),
    {},
  );
  assert.deepEqual(statuses("Password Manager Inc. was hacked."), {});
  assert.deepEqual(statuses("Your mobile was leaked."), { phone: C });
  assert.deepEqual(
    statuses(
      "Seuls les quatre derniers chiffres de votre carte bancaire ont été exposés.",
    ),
    { cardpartial: C },
  );
});

test("everyday wording with a stray negation never clears exposed data", () => {
  for (const [text, id] of [
    [
      "Cette attaque a entraîné un accès non autorisé à une partie des données associées à votre compte : nom.",
      "name",
    ],
    [
      "Hormis votre adresse e-mail, aucune information n’a été touchée.",
      "email",
    ],
    ["Except for your email, no information was affected.", "email"],
    [
      "Votre IBAN figure parmi les données consultées sans votre accord.",
      "iban",
    ],
    ["Votre mot de passe a été volé, ce n’est pas une erreur.", "password"],
    ["Your password, which was not encrypted, was stolen.", "password"],
    ["Your address was stolen, no other data was affected.", "address"],
    [
      "Votre adresse a été volée, aucune autre donnée n’a été touchée.",
      "address",
    ],
    [
      "Your name was exposed because our server was not properly secured.",
      "name",
    ],
    [
      "The incident resulted in unauthorized access to files containing SSNs.",
      "ssn",
    ],
  ])
    assert.deepEqual(statuses(text), { [id]: C }, text);
  for (const [text, id] of [
    ["Il n’y a eu aucun accès non autorisé à votre IBAN.", "iban"],
    ["Hormis votre IBAN, toutes vos données ont été volées.", "iban"],
    ["There was no unauthorized access to your password.", "password"],
    ["Votre IBAN ne figure pas parmi les données volées.", "iban"],
  ])
    assert.deepEqual(statuses(text), { [id]: "EXPLICITLY_EXCLUDED" }, text);
});
test("hostile spacing and repeated phrases stay fast", () => {
  for (const unit of [
    " ",
    "\u00a0",
    "no evidence that ",
    "sauf votre ",
    "a",
    ", ",
  ]) {
    const start = performance.now();
    analyze("email " + unit.repeat(30000).slice(0, 29000) + " email");
    assert.ok(performance.now() - start < 1000, JSON.stringify(unit));
  }
});
test("a contrast settles each side of the sentence", () => {
  const read = (text) =>
    Object.fromEntries(analyze(text).map((f) => [f.id, f.status]));
  const yes = "CONFIRMED_EXPOSURE",
    no = "EXPLICITLY_EXCLUDED";
  const nouns = [
    ["votre IBAN", "iban", "your IBAN"],
    ["votre mot de passe", "password", "your password"],
    ["votre téléphone", "phone", "your phone number"],
    ["votre passeport", "passport", "your passport"],
    ["votre salaire", "income", "your salary"],
  ];
  for (const [a, x, ea] of nouns)
    for (const [b, y, eb] of nouns) {
      if (x === y) continue;
      const cap = (s) => s[0].toUpperCase() + s.slice(1);
      for (const [text, first, second] of [
        [`${cap(a)} a été divulgué, mais pas ${b}.`, yes, no],
        [`${cap(a)} a été divulgué, pas ${b}.`, yes, no],
        [`${cap(a)}, mais pas ${b}, a été volé.`, yes, no],
        [`${cap(a)} a fuité, contrairement à ${b}.`, yes, no],
        [`Ni ${a} ni ${b} n’ont été volés.`, no, no],
        [`${cap(ea)} was disclosed, but not ${eb}.`, yes, no],
        [`${cap(ea)} was stolen, unlike ${eb}.`, yes, no],
        [`Neither ${ea} nor ${eb} was taken.`, no, no],
      ])
        assert.deepEqual(read(text), { [x]: first, [y]: second }, text);
    }
});
test("sign-in secrets are told apart", () => {
  const ids = (text) =>
    analyze(text)
      .map((f) => f.id)
      .sort();
  for (const [text, ...wanted] of [
    ["Your one-time code was intercepted.", "otp"],
    ["Le code reçu par SMS a été volé.", "otp"],
    ["Votre secret TOTP a été copié.", "totp"],
    ["Your recovery codes were stolen.", "recovery"],
    ["Vos codes de secours ont fuité.", "recovery"],
    ["Your passkey was exposed.", "passkey"],
    ["Vos cookies de session ont été volés.", "session"],
    ["Your refresh token was stolen.", "refresh"],
    ["Your access token was stolen.", "token"],
    ["Votre clé API a fuité.", "apikey"],
    ["Your private SSH key was copied.", "privatekey"],
    ["L’empreinte de votre mot de passe a été volée.", "hash"],
    ["Votre code PIN a été volé.", "pin"],
  ])
    assert.deepEqual(ids(text), wanted, text);
});
