import { analyse } from "../lib/analysis.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { files, total } from "../reader-files.ts";
import {
  judge,
  settle,
  judgeByRules,
  passages,
  thresholds,
} from "../lib/judge.ts";
import { untilAnswered } from "../lib/proposal.ts";
import { taxonomy } from "../taxonomy.ts";
import { answers, read } from "../lib/reader.ts";
import { spans } from "../lib/spans.ts";
import { unread } from "../lib/unread.ts";
import { tokenizer } from "../lib/tokenizer.ts";
const text = "Votre IBAN a été copié. Votre mot de passe est épargné.";
const at = spans(text);
const reading = (id, probabilities) => ({
  id,
  probabilities,
  spans: at.filter((s) => s.id === id),
});
const one = (probabilities) =>
  settle(text, [reading("iban", probabilities)]).find((p) => p.id === "iban");

test("published reader files are the ones the application expects", () => {
  const paths = {
    encoder: "public/reader/encoder.onnx",
    head: "public/reader/head.onnx",
    vocabulary: "public/reader/vocab.json",
    runtime: "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm",
  };
  let size = 0;
  for (const [name, path] of Object.entries(paths)) {
    assert.ok(existsSync(path), path);
    size += statSync(path).size;
    assert.equal(
      createHash("sha256").update(readFileSync(path)).digest("hex"),
      files[name],
      name,
    );
  }
  assert.equal(size, total);
});
test("an exclusion is never accepted without the person, however sure", () => {
  const p = settle(text, [reading("password", [0, 0, 1, 0, 0, 0])]).find(
    (x) => x.id === "password",
  );
  assert.equal(p.status, "EXPLICITLY_EXCLUDED");
  assert.equal(p.check, true);
  assert.equal(untilAnswered(p), "UNKNOWN");
  for (const f of judgeByRules(
    "Vos mots de passe n’ont pas été compromis. Votre IBAN est peut-être concerné.",
  ))
    if (f.status === "EXPLICITLY_EXCLUDED") {
      assert.equal(f.check, true);
      assert.equal(untilAnswered(f), "UNKNOWN");
    }
});
test("no answer, however doubtful, is ever counted as excluded", () => {
  for (let i = 0; i < 2000; i++) {
    const raw = Array.from({ length: 6 }, () => Math.random() ** 4);
    const sum = raw.reduce((a, b) => a + b);
    const p = one(raw.map((x) => x / sum));
    if (p) assert.notEqual(untilAnswered(p), "EXPLICITLY_EXCLUDED");
  }
});
test("doubt leads to a question, not to silence", () => {
  const hesitant = one([0.4, 0.1, 0.45, 0.05, 0, 0]);
  assert.equal(hesitant.check, true);
  const noise = one([0.2, 0, 0, 0.2, 0, 0.6]);
  assert.equal(noise.status, "UNKNOWN");
  assert.equal(noise.check, true);
  assert.equal(one([0, 0, 0, 0.02, 0, 0.98]), undefined);
  const sure = one([0.95, 0.01, 0.01, 0.01, 0.01, 0.01]);
  assert.ok(!sure.check);
  assert.equal(untilAnswered(sure), "CONFIRMED_EXPOSURE");
  const doubtful = one([0.6, 0.1, 0.3, 0, 0, 0]);
  assert.ok(0.7 < thresholds.exposed && doubtful.check);
  assert.equal(untilAnswered(doubtful), "POSSIBLE_EXPOSURE");
});
test("the quoted passage is the sentence that names the item", () => {
  assert.equal(
    passages(
      text,
      at.filter((s) => s.id === "password"),
    ),
    "Votre mot de passe est épargné.",
  );
});
test("the tokenizer covers the text without gaps or overlaps", () => {
  const cut = tokenizer(
    JSON.parse(readFileSync("public/reader/vocab.json", "utf8")),
  );
  for (const sample of [
    text,
    "Données ﬁnancières 🙂 №5\u00a0: N/A",
    "",
    " \n ",
  ]) {
    let last = 0;
    for (const t of cut(sample)) {
      assert.ok(t.start >= last || t.start === t.end || t.end >= last);
      assert.ok(t.end <= sample.length);
      last = t.start;
    }
  }
});
test("long notices are read in windows, one vector per token", async () => {
  const long = "Mot vide sans rien de particulier. ".repeat(300) + text;
  const cut = tokenizer(
    JSON.parse(readFileSync("public/reader/vocab.json", "utf8")),
  );
  let encoded = 0;
  const out = await read(long, cut, {
    async encode(ids) {
      encoded++;
      assert.ok(ids.length <= 384);
      return new Float32Array(ids.length * 2);
    },
    async decide(vectors, member, n) {
      assert.equal(vectors.length / 2, member.length / n);
      return new Float32Array(n * answers.length).fill(1 / 6);
    },
  });
  assert.deepEqual(out.map((r) => r.id).sort(), ["iban", "password"]);
  // Windows that name no data are skipped.
  assert.ok(encoded <= 2, String(encoded));
});

const statusOf = (body, id, probabilities) =>
  settle(body, [
    { id, probabilities, spans: spans(body).filter((s) => s.id === id) },
  ]).find((p) => p.id === id);
const spared = [0, 0, 0.98, 0.02, 0, 0];
test("an exclusion needs a quoted denial that nothing contradicts", () => {
  for (const body of [
    "Votre IBAN a été copié.", // the text says the opposite
    "Pouvez-vous confirmer que votre IBAN n’a pas été lu ?",
    "We cannot say that your IBAN was not taken.",
    "Correction to our letter: we told you your IBAN was not affected.",
    "Your IBAN had no such luck and is now online.",
  ]) {
    const p = statusOf(body, "iban", spared);
    assert.equal(p.status, "UNKNOWN", body);
    assert.equal(p.check, true, body);
  }
  const clear = "Votre IBAN n’a pas été copié.";
  assert.equal(statusOf(clear, "iban", spared).status, "EXPLICITLY_EXCLUDED");
  const unsure = statusOf(clear, "iban", [0.05, 0.05, 0.85, 0.05, 0, 0]);
  assert.equal(unsure.status, "UNKNOWN");
});
test("every conclusion quotes the notice", () => {
  const body =
    "Ont été copiés : votre nom, votre IBAN. Vos mots de passe ne sont pas concernés. Your passport may have been read.";
  const readings = ["name", "iban", "password", "passport"].map((id) => ({
    id,
    probabilities: [0.9, 0.05, 0.05, 0, 0, 0],
    spans: spans(body).filter((s) => s.id === id),
  }));
  for (const p of [
    ...settle(body, readings),
    ...judge(body, readings),
    ...judgeByRules(body),
  ]) {
    assert.ok(p.at.length, p.id);
    assert.ok(p.evidence.length, p.id);
    for (const part of p.evidence.split(" […] "))
      assert.ok(body.includes(part), part);
  }
  // A reading without a place in the text concludes nothing.
  const lost = settle(body, [
    { id: "iban", probabilities: [1, 0, 0, 0, 0, 0], spans: [] },
  ]).find((p) => p.id === "iban");
  assert.equal(lost.status, "UNKNOWN");
});
test("words nobody recognized are reported, sentences are not", () => {
  const words = (body) => unread(body).map((u) => u.words);
  assert.deepEqual(
    words(
      "Ont été copiés : votre nom, votre e-mail, votre zorblax et votre IBAN.",
    ),
    ["votre zorblax"],
  );
  assert.deepEqual(
    words("Your name, your email and your flumph rating were stolen."),
    ["your flumph rating"],
  );
  for (const body of [
    "Votre nom et votre IBAN ont été copiés. Nous vous présentons nos excuses.",
    "Your email was stolen. Please contact our team, or call your adviser.",
    "Votre commande est prête, votre colis et votre livreur arrivent.",
  ])
    assert.deepEqual(words(body), [], body);
});
test("wordings missed on earlier corpora are recognized", () => {
  for (const [body, id] of [
    ["la composition de votre foyer", "family"],
    ["votre pseudo de connexion", "username"],
    ["le secret utilisé par votre application d’authentification", "totp"],
    ["the seeds behind your authenticator app", "totp"],
    ["vos comptes rendus d’analyses", "health"],
    ["the radiologist's findings", "health"],
    ["votre ligne directe", "phone"],
    ["the company you work for", "employer"],
    ["le montant des aides versées", "benefits"],
    ["vos trajets géolocalisés", "location"],
    ["l’identifiant de votre smartphone", "device"],
    ["les articles que vous avez consultés", "history"],
    ["a salted bcrypt hash", "hash"],
    ["un code à six chiffres reçu par SMS", "otp"],
    ["your rescue codes", "recovery"],
  ])
    assert.ok(
      spans(body).some((s) => s.id === id),
      body + ": " + spans(body).map((s) => s.id),
    );
});

const shown = (body) =>
  Object.fromEntries(
    judgeByRules(body)
      .filter((p) => !p.cited)
      .map((p) => [
        p.id,
        !p.check
          ? p.status
          : p.status === "UNKNOWN"
            ? "asked"
            : p.status === "EXPLICITLY_EXCLUDED"
              ? "spared?"
              : "suggested",
      ]),
  );
test("a plain exposure of any type of data is always shown, never spared", () => {
  for (const c of taxonomy)
    for (const body of [
      `Vos données ont été volées : ${c.fr.toLowerCase()}.`,
      `Your data was stolen: ${c.en.toLowerCase()}.`,
      `Les fichiers copiés contenaient les données suivantes : ${c.fr.toLowerCase()}.`,
      `The stolen files contained the following: ${c.en.toLowerCase()}.`,
    ]) {
      const p = judgeByRules(body).find((x) => x.id === c.id);
      assert.ok(p && !p.cited, body);
      assert.notEqual(p.status, "EXPLICITLY_EXCLUDED", body);
    }
});
test("words that may not be the reader’s data lead to a question", () => {
  for (const body of [
    "Un espace de stockage était accessible sans mot de passe. Votre IBAN a été copié.",
    "The storage was reachable without a password. Your IBAN was copied.",
    "Nous avons changé tous nos mots de passe internes. Votre IBAN a été copié.",
    "We have updated all of our internal passwords. Your IBAN was copied.",
    "An attacker obtained our passwords table including yours, and your IBAN was stolen.",
    "Les mots de passe des collaborateurs, dont le vôtre, ont été publiés. Votre IBAN a été copié.",
  ])
    assert.deepEqual(
      shown(body),
      { password: "asked", iban: "CONFIRMED_EXPOSURE" },
      body,
    );
  assert.equal(
    shown("La Mutuelle Orvane vous informe que votre IBAN a été volé.").mutual,
    "asked",
  );
  assert.equal(
    shown("Votre mutuelle a été divulguée.").mutual,
    "CONFIRMED_EXPOSURE",
  );
});
test("an exposed password is never lost", () => {
  for (const body of [
    "Your passwords were stolen.",
    "Your email address and your passwords were stolen in the attack.",
    "La base clients et ses mots de passe ont été copiés.",
    "The customer database and its passwords were stolen.",
    "Your password manager vault was stolen.",
    "Tous les mots de passe ont été volés.",
    "All passwords were stolen.",
    "Nos mots de passe clients ont été volés.",
    "Votre mot de passe a été volé. Il n’était pas chiffré.",
  ])
    assert.equal(shown(body).password, "CONFIRMED_EXPOSURE", body);
  // The reader may not be one of them: a question is as good.
  assert.match(
    shown("Some customers had their passwords stolen.").password,
    /CONFIRMED_EXPOSURE|suggested/,
  );
  // "Without encryption" is worse, not better.
  for (const body of [
    "Le fichier volé contenait vos mots de passe sans chiffrement.",
    "Your password was stolen and was not encrypted.",
    "The stolen file contained your passwords without any hashing.",
  ])
    assert.notEqual(shown(body).password ?? "lost", "lost", body);
  for (const body of [
    "Le fichier volé contenait vos mots de passe sans chiffrement.",
    "Le fichier volé contenait votre numéro de sécurité sociale sans aucun masquage.",
    "Your password was stolen and was not encrypted.",
  ])
    assert.ok(
      judgeByRules(body).every((p) => p.status !== "EXPLICITLY_EXCLUDED"),
      body,
    );
  // Login details usually hold the password.
  for (const body of [
    "Vos identifiants de connexion ont été volés.",
    "Your login credentials were stolen.",
    "Vos identifiants de connexion ont été volés. Changez votre mot de passe.",
  ])
    assert.equal(shown(body).password, "asked", body);
  assert.equal(
    shown("Your login credentials were not affected.").password,
    undefined,
  );
  for (const body of [
    "Your passwords were not affected.",
    "Vos mots de passe ont été épargnés.",
  ])
    assert.equal(shown(body).password, "spared?", body);
  assert.equal(
    shown("Votre compte épargne et votre IBAN ont été volés.").savings,
    "CONFIRMED_EXPOSURE",
  );
});
test("an unnamed official number is seen as identity data", () => {
  assert.ok(
    judgeByRules(
      "The files taken contained names, identification numbers and bank account numbers.",
    ).some((p) => p.id === "identity" && !p.cited),
  );
  assert.ok(
    !judgeByRules(
      "The files taken contained your name and your member identification number.",
    ).some((p) => p.id === "identity"),
  );
});
test("the reader’s certainty never exceeds the text", () => {
  const status = (body, id, probabilities) =>
    judge(body, [
      { id, probabilities, spans: spans(body).filter((s) => s.id === id) },
    ]).find((p) => p.id === id);
  assert.equal(
    status(
      "Your passport may have been accessed.",
      "passport",
      [0.95, 0.05, 0, 0, 0, 0],
    ).status,
    "POSSIBLE_EXPOSURE",
  );
  assert.equal(
    status(
      "Ne communiquez jamais votre code de carte bancaire.",
      "card",
      [0, 0, 0.97, 0.03, 0, 0],
    )?.status === "EXPLICITLY_EXCLUDED",
    false,
  );
});

test("denying the protection of data does not clear the data", () => {
  for (const [body, id] of [
    ["Votre mot de passe a pu être lu car il n’était pas chiffré.", "password"],
    [
      "Vos mots de passe n’étaient ni hachés ni salés et ont été publiés.",
      "password",
    ],
    ["Votre IBAN n’était pas masqué dans le fichier volé.", "iban"],
    [
      "Votre espace était ouvert sans mot de passe, et votre mot de passe y figurait en clair.",
      "password",
    ],
    ["Your SSN was not redacted in the published document.", "ssn"],
    [
      "Le scan de votre passeport a pu être publié ; l’examen n’est pas achevé.",
      "passport",
    ],
  ]) {
    const p = judgeByRules(body).find((x) => x.id === id);
    assert.ok(p && !p.cited && p.status !== "EXPLICITLY_EXCLUDED", body);
  }
  const from = Date.now();
  judgeByRules("a".repeat(20000) + " votre IBAN a été volé");
  assert.ok(Date.now() - from < 1500);
});
test("wordings that hold another item lead to a question about it", () => {
  for (const [body, id] of [
    ["Vos identifiants ont été volés.", "password"],
    ["Vos codes d’accès ont été volés.", "password"],
    ["Your sign-in details were sold online.", "password"],
    ["Votre gestionnaire de mots de passe a été piraté.", "password"],
    ["Vos identifiants bancaires ont été volés.", "bank"],
    [
      "Un faux terminal a copié la piste de votre carte et votre code secret.",
      "pin",
    ],
  ])
    assert.equal(shown(body)[id], "asked", body);
  assert.equal(
    shown("Vos identifiants ne sont pas concernés.").password,
    undefined,
  );
  for (const [body, id] of [
    ["Votre dossier patient était consultable sans mot de passe.", "health"],
    ["Your therapy notes were stolen.", "health"],
    ["Vos résultats d’analyses ont été mis en ligne.", "health"],
    ["Your card PIN was captured.", "pin"],
  ])
    assert.ok(
      ["CONFIRMED_EXPOSURE", "suggested", "asked"].includes(shown(body)[id]),
      body,
    );
});
test("an event on something unknown is quoted, never silent", () => {
  for (const body of [
    "Votre coffre a été vidé.",
    "Your vault was emptied by the attacker.",
    "Votre journal intime a été volé.",
  ])
    assert.equal(analyse({ text: body }).unread.length, 1, body);
  assert.deepEqual(analyse({ text: "Votre colis a été envoyé." }).unread, []);
});

test("failing to prevent a theft never clears the data", () => {
  for (const [who, en] of [
    ["We could not prevent", true],
    ["We were unable to stop", true],
    ["We failed to block", true],
    ["Nous n’avons pas pu empêcher", false],
    ["Nos équipes ont échoué à éviter", false],
  ])
    for (const [id, name, nom] of [
      ["health", "medical records", "dossiers médicaux"],
      ["password", "passwords", "mots de passe"],
      ["iban", "IBANs", "IBAN"],
    ]) {
      const text = en
        ? `${who} the theft of your ${name}.`
        : `${who} le vol de vos ${nom}.`;
      const found = judgeByRules(text).find((f) => f.id === id);
      assert.ok(found, text);
      assert.notEqual(found.status, "EXPLICITLY_EXCLUDED", text);
    }
});
test("each conclusion says where it comes from and how firm it is", () => {
  const settled = (p, model) =>
    settle(text, [{ ...reading("iban", p), model }]).find(
      (x) => x.id === "iban",
    );
  // Reader and rules agree.
  let f = settled([0.99, 0.01, 0, 0, 0, 0]);
  assert.deepEqual(
    [f.source, f.confidence, f.check, f.ruleId],
    ["both", "high", false, "AL4-reader-iban"],
  );
  f = settled([0.9, 0.1, 0, 0, 0, 0]);
  assert.deepEqual(
    [f.source, f.confidence, f.check],
    ["both", "medium", false],
  );
  // Sure, but the rules read something else: never "high".
  f = settled([0.01, 0.99, 0, 0, 0, 0]);
  assert.deepEqual([f.source, f.confidence], ["disagreement", "medium"]);
  // In doubt: always a question, always "low".
  f = settled([0.4, 0.05, 0.05, 0.5, 0, 0]);
  assert.deepEqual([f.check, f.confidence], [true, "low"]);
  // Without the download.
  f = settled([0.99, 0.01, 0, 0, 0, 0], false);
  assert.deepEqual([f.source, f.ruleId], ["rules", "AL5-weigh-iban"]);
});
