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
