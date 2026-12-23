// The reading must hold for any data, layout and surrounding text, not only
// for the sentences the weights were learnt from. No expected answer here
// comes from a labelled corpus.
import assert from "node:assert/strict";
import test from "node:test";
import { order, weigh } from "../lib/arbiter.ts";
import weights from "../lib/arbiter-data.ts";
import { judgeByRules } from "../lib/judge.ts";

const items = [
  ["password", "votre mot de passe", "your password"],
  ["iban", "votre IBAN", "your IBAN"],
  ["passport", "votre passeport", "your passport"],
  ["ssn", "votre numéro de sécurité sociale", "your Social Security number"],
  ["health", "votre dossier médical", "your medical record"],
  ["phone", "votre numéro de téléphone", "your phone number"],
  ["email", "votre adresse e-mail", "your email address"],
  ["birthdate", "votre date de naissance", "your date of birth"],
  ["licence", "votre permis de conduire", "your driver’s license"],
  ["income", "votre revenu", "your income"],
];
const taken = {
  fr: [
    (x) => `Des pirates ont copié ${x}.`,
    (x) => `Le fichier volé contenait ${x}.`,
    (x) => `Nous vous informons que ${x} a été dérobé lors de l’attaque.`,
    (x) => `Parmi les données exfiltrées figure ${x}.`,
    (x) => `Informations concernées : ${x}.`,
    (x) => `L’intrus a eu accès à ${x}.`,
  ],
  en: [
    (x) => `Attackers copied ${x}.`,
    (x) => `The stolen file contained ${x}.`,
    (x) => `We are writing to tell you that ${x} was taken in the attack.`,
    (x) => `The exposed data includes ${x}.`,
    (x) => `Information involved: ${x}.`,
    (x) => `The intruder gained access to ${x}.`,
  ],
};
const spared = {
  fr: [
    (x) => `${x[0].toUpperCase() + x.slice(1)} n’a pas été touché.`,
    (x) => `Le fichier volé ne contenait pas ${x}.`,
  ],
  en: [
    (x) => `${x[0].toUpperCase() + x.slice(1)} was not affected.`,
    (x) => `The stolen file did not contain ${x}.`,
  ],
};
const around = {
  fr: [
    (s) => s,
    (s) => s.toUpperCase(),
    (s) => s.replaceAll("’", "'").toLowerCase(),
    (s) =>
      `Bonjour,\n\n${s}\n\nNous vous présentons nos excuses.\nLe service client`,
    (s) => `${s}\nNe communiquez jamais vos codes par téléphone.`,
    (s) => s.replace(/ (?=\S+ \S+$)/, "\n"),
  ],
  en: [
    (s) => s,
    (s) => s.toUpperCase(),
    (s) => s.replaceAll("’", "'").toLowerCase(),
    (s) => `Dear customer,\n\n${s}\n\nWe apologize.\nCustomer service`,
    (s) => `${s}\nNever share your codes with anyone.`,
    (s) => s.replace(/ (?=\S+ \S+$)/, "\n"),
  ],
};
const exposed = (f) =>
  f && !f.cited && f.status !== "EXPLICITLY_EXCLUDED" && f.status !== "UNKNOWN";
const every = function* (kinds) {
  for (const lang of ["fr", "en"])
    for (const [id, fr, en] of items)
      for (const say of kinds[lang])
        for (const wrap of around[lang])
          yield [id, wrap(say(lang === "fr" ? fr : en))];
};

test("data said to be taken is shown, whatever it is and however laid out", () => {
  let all = 0,
    asked = 0;
  const lost = [];
  for (const [id, text] of every(taken)) {
    all++;
    const f = judgeByRules(text).find((x) => x.id === id);
    // Hidden or proposed as spared: never. A question: rarely.
    if (!f || f.cited || f.status === "EXPLICITLY_EXCLUDED") lost.push(text);
    else if (!exposed(f)) asked++;
  }
  assert.deepEqual(lost, []);
  assert.ok(asked / all < 0.1, `${asked} left open out of ${all}`);
});
test("data said to be spared is never announced as exposed, and always asked", () => {
  let all = 0,
    wrong = [];
  for (const [id, text] of every(spared)) {
    all++;
    const f = judgeByRules(text).find((x) => x.id === id);
    if (exposed(f) && !f.check) wrong.push(text);
    if (f?.status === "EXPLICITLY_EXCLUDED") assert.ok(f.check, text);
  }
  assert.ok(wrong.length / all < 0.05, wrong.join("\n"));
});
test("a hedge is not read as a certainty", () => {
  for (const [id, fr, en] of items)
    for (const text of [
      `Il est possible que ${fr} ait été consulté.`,
      `An unauthorized person may have viewed ${en}.`,
    ]) {
      const f = judgeByRules(text).find((x) => x.id === id);
      assert.ok(f && f.status !== "CONFIRMED_EXPOSURE", text);
    }
});
test("the learnt weights are whole and hold no private data", () => {
  const clues = weights.clues.split("\n");
  assert.equal(new Set(clues).size, clues.length);
  assert.equal(atob(weights.weights).length, clues.length * order.length);
  for (const clue of clues) assert.doesNotMatch(clue, /@|https?:|\d{2}/, clue);
  const shares = weigh([], weights);
  assert.ok(Math.abs(shares.reduce((a, b) => a + b) - 1) < 1e-9);
});

test("data described by its use instead of its name is seen", () => {
  for (const [id, text] of [
    [
      "bank",
      "Le compte bancaire où vos loyers sont versés figurait dans le fichier volé.",
    ],
    ["bank", "The account your pension is paid into was in the stolen file."],
    [
      "bank",
      "The account that your refunds are sent to was copied by the attackers.",
    ],
    [
      "totp",
      "La clé qui associe votre application d'authentification à votre profil a été volée.",
    ],
    [
      "totp",
      "The secret that links your authenticator app to your profile was stolen.",
    ],
    ["refresh", "Les jetons d'accès et de renouvellement ont été dérobés."],
    ["refresh", "Access and refresh tokens were stolen."],
    ["cvv", "Your card number, expiry date and security code were copied."],
    [
      "cvv",
      "Your card number, expiration date and the verification value were taken.",
    ],
    ["health", "Vos comptes rendus de radio ont été copiés."],
    ["health", "Your blood results were stolen."],
    ["health", "Les résultats de vos examens ont été volés."],
    ["health", "Vos bilans sanguins ont été publiés."],
    ["workaddress", "L'adresse du site où vous exercez a été divulguée."],
    [
      "messages",
      "Les messages que contient votre boîte ont été lus par un tiers.",
    ],
    ["support", "Vos échanges avec notre service client ont été copiés."],
    ["recordings", "Recordings of your calls were stolen."],
    ["logs", "The times at which you signed in were exposed."],
    ["income", "Le montant de votre salaire a été divulgué."],
    ["family", "Votre situation matrimoniale a été divulguée."],
    ["absences", "Vos arrêts de travail ont été divulgués."],
    ["claim", "The description of your accident was stolen."],
  ]) {
    const f = judgeByRules(text).find((x) => x.id === id);
    assert.ok(exposed(f) && !f.cited, `${id}: ${text}`);
  }
});
test("a denial taken back by the same letter never clears the data", () => {
  for (const [id, text] of [
    [
      "ssn",
      "Dans notre courrier du 3 mars, nous indiquions que votre numéro de sécurité sociale n'était pas concerné. C'était une erreur, il a bien été volé.",
    ],
    [
      "iban",
      "In our earlier letter we said your IBAN was not affected. That was wrong: it was copied.",
    ],
    [
      "password",
      "Our first message said your password was not involved. We now know this was inaccurate.",
    ],
    [
      "email",
      "Vous aviez été informé que votre adresse e-mail n'était pas touchée. Finalement, elle l'est.",
    ],
  ]) {
    const f = judgeByRules(text).find((x) => x.id === id);
    assert.ok(f && f.status !== "EXPLICITLY_EXCLUDED", text);
  }
});
test("an exception, a lost protection, a correction or 'except you' never suggests spared", () => {
  const traps = [
    (fr) => `Hormis ${fr}, aucune information n'a été dérobée.`,
    (fr) => `Rien n'a été touché, à l'exclusion de ${fr}.`,
    (fr) => `Malheureusement, ${fr} n'est plus à l'abri.`,
    (fr) => `Nous n'avons pas réussi à préserver ${fr}.`,
    (fr) =>
      `Nous vous avions écrit que ${fr} n'était pas concerné. C'est faux.`,
    (fr) =>
      `Chez la majorité des clients, ${fr} n'a pas été copié. Vous n'en faites pas partie.`,
    (fr) => `Rien n'indique que ${fr} n'ait pas été copié.`,
  ];
  const english = [
    (en) => `Save for ${en}, nothing was accessed.`,
    (en) => `We were unable to keep ${en} private.`,
    (en) => `We first told you ${en} was not taken. We were wrong.`,
    (en) => `Most members did not have ${en} copied. You are not one of them.`,
    (en) => `There is no proof that ${en} was not copied.`,
  ];
  for (const [id, fr, en] of items)
    for (const text of [
      ...traps.map((f) => f(fr)),
      ...english.map((f) => f(en)),
    ]) {
      const f = judgeByRules(text).find((x) => x.id === id);
      assert.ok(f, "lost: " + text);
      assert.notEqual(f.status, "EXPLICITLY_EXCLUDED", text);
    }
});
test("the sentence that corrects an earlier message is quoted with it", () => {
  const [f] = judgeByRules(
    "Nous avions indiqué que les numéros de sécurité sociale n'étaient pas concernés. L'enquête montre qu'ils figuraient dans les fichiers copiés.",
  );
  assert.equal(f.id, "ssn");
  assert.ok(f.check);
  assert.match(f.evidence, /figuraient dans les fichiers copiés/);
});
test("everyday and short names of critical data are never dropped", () => {
  for (const [id, text] of [
    ["bank", "Votre nom et votre n° de compte ont été volés."],
    ["ssn", "Your date of birth and SIN were taken."],
    ["ssn", "Your NI number was copied."],
    ["card", "Your name, address and card were stolen."],
    ["card", "Les fraudeurs ont copié les 16 chiffres et la date de validité."],
    ["health", "Your counselling records were stolen."],
    ["health", "Votre dossier psychiatrique a été consulté."],
    ["idcard", "La copie de votre carte eID a été volée."],
    ["password", "Vos données de connexion ont été publiées."],
    [
      "password",
      "Vos données de connexion ont été publiées. Nous ne vous demanderons jamais votre mot de passe.",
    ],
    [
      "bank",
      "Vos renseignements bancaires ont été volés. Nous ne demandons jamais vos coordonnées bancaires.",
    ],
  ]) {
    const f = judgeByRules(text).find((x) => x.id === id);
    assert.ok(f && !f.cited, text);
    assert.ok(f.check || exposed(f), text);
  }
});
test("an exercise or a story in the press states nothing", () => {
  for (const text of [
    "Exercice de crise. Dans ce scénario fictif, les mots de passe ont été volés.",
    "This is only a drill: your passwords were stolen.",
  ])
    for (const f of judgeByRules(text)) assert.ok(f.check, text);
});
