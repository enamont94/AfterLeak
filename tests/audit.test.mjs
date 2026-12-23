// One test per finding of the independent review made before version 0.7.
import { critical as sensitive } from "../lib/critical.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { analyze } from "../engine.ts";
import { judgeByRules } from "../lib/judge.ts";
import { allLetters } from "../lib/letters.ts";
import { assess } from "../risk.ts";
import { catalogue } from "../remediation.ts";

const calm = {
  fraud: false,
  reuse: false,
  secured: false,
  phished: false,
  blocked: false,
  mfa: false,
  age: "",
  country: "FR",
};
const plan = (ids, context = {}, origin = {}, en = true) =>
  assess(
    en,
    ids,
    [],
    { ...calm, ...context },
    {
      unresolved: false,
      notice: true,
      suspect: false,
      ...origin,
    },
  );
const steps = (p, id) => p.actions.find((a) => a.id === id)?.action ?? "";
const read = (text) =>
  Object.fromEntries(analyze(text).map((f) => [f.id, f.status[0]]));

// C confirmed (declared), E excluded, U left open.
const critical = [
  [
    "Votre IBAN a été divulgué, mais pas votre mot de passe.",
    "iban:C password:E",
  ],
  [
    "Votre mot de passe n'a pas été divulgué, contrairement à votre IBAN.",
    "password:E iban:C",
  ],
  [
    "Votre mot de passe n’a pas été volé, contrairement à votre IBAN et à votre e-mail.",
    "password:E iban:C email:C",
  ],
  [
    "Contrairement à votre IBAN, votre mot de passe n'a pas été volé.",
    "iban:C password:E",
  ],
  [
    "Vos mots de passe n'ont pas été dérobés, à l'inverse de vos e-mails.",
    "password:E email:C",
  ],
  ["Your password was not leaked, but your IBAN was.", "password:E iban:C"],
  [
    "Votre passeport n'a pas été volé mais votre IBAN et votre téléphone l'ont été.",
    "passport:E iban:C phone:C",
  ],
  [
    "Votre IBAN a été volé alors que votre mot de passe ne l'a pas été.",
    "iban:C password:E",
  ],
  [
    "Bien que votre IBAN ait été volé, votre mot de passe est resté chiffré et n'a pas été copié.",
    "iban:C password:E",
  ],
  [
    "Votre IBAN a été divulgué. Votre mot de passe, en revanche, ne l'a pas été.",
    "iban:C password:E",
  ],
  ["Your email, not your password, was stolen.", "email:C password:E"],
  [
    "Aucun mot de passe n'a été volé, seulement des adresses e-mail.",
    "password:E email:C",
  ],
  ["Aucune donnée autre que votre e-mail n'a été volée.", "email:C"],
  [
    "Everything except your password was stolen, including your IBAN.",
    "password:E iban:C",
  ],
  ["Votre e-mail a été volé, sans votre mot de passe.", "email:C password:E"],
  ["Your card number was stolen, without the CVV.", "card:C cvv:E"],
  ["Personne n'a accédé à votre mot de passe.", "password:E"],
  ["Nobody accessed your bank details or your SSN.", "bank:E ssn:E"],
  ["Personne n'ignore que votre IBAN a été volé.", "iban:C"],
  ["The attackers tried to access your password but failed.", "password:E"],
  ["L'attaque a été bloquée avant que votre IBAN ne soit copié.", "iban:E"],
  [
    "Les mots de passe de certains clients ont été volés, mais pas le vôtre.",
    "password:E",
  ],
  ["Votre IBAN était masqué dans le fichier volé.", "iban:U"],
  [
    "We mistakenly told you your password was not affected. It was.",
    "password:U",
  ],
  [
    "Votre IBAN n'est pas concerné, sauf si vous avez commandé en 2024.",
    "iban:U",
  ],
  ["Votre IBAN n'a pas été consulté, il a été téléchargé.", "iban:C"],
  ["Your password was not changed after it was stolen.", "password:C"],
  [
    "Your bank details were not deleted before the attackers copied them.",
    "bank:C",
  ],
  [
    "Les attaquants n'ont pu consulter que votre nom et votre e-mail.",
    "name:C email:C",
  ],
  [
    "The name of your employer was in the file; your contract terms were not.",
    "employer:C contract:E",
  ],
];
test("critical negations are never the wrong way round", () => {
  for (const [text, wanted] of critical) {
    const got = read(text);
    for (const pair of wanted.split(" ")) {
      const [id, status] = pair.split(":");
      assert.equal(got[id], status, `${id} in: ${text}`);
    }
  }
});
test("no exclusion is ever settled without the person", () => {
  for (const [text] of critical)
    for (const p of judgeByRules(text))
      if (p.status === "EXPLICITLY_EXCLUDED") assert.ok(p.check, text);
});
test("what could not be verified is not reported as exposed", () => {
  const got = read(
    "Ni votre IBAN ni votre mot de passe n'ont été volés, mais votre nom n'a pas pu être vérifié.",
  );
  assert.equal(got.iban, "E");
  assert.notEqual(got.name, "C");
});

test("a prevention plan states no exposure", () => {
  const every = plan(
    [],
    {},
    {
      purpose: "prevention",
      watch:
        "password email totp card cvv pin iban signature biometric proof phone".split(
          " ",
        ),
    },
  );
  assert.ok(every.risks.length > 5);
  for (const r of every.risks) {
    assert.deepEqual(r.aggravators, [], r.id);
    assert.deepEqual(r.unknowns, [], r.id);
  }
  assert.doesNotMatch(steps(every, "mfa"), /affected/);
});
test("aggravating factors stay conditional until confirmed", () => {
  const find = (p) => p.risks.find((r) => r.id === "account-takeover");
  assert.equal(find(plan(["password", "email"])).conditional, false);
  assert.equal(
    find(plan(["password", "email"], {}, { suspect: true })).conditional,
    true,
  );
  assert.equal(
    find(assess(true, ["email"], ["password"], calm)).conditional,
    true,
  );
});
test("a suspicious message does not get a card blocked on its word", () => {
  assert.match(steps(plan(["card", "cvv"]), "card-block"), /are exposed/);
  assert.doesNotMatch(
    steps(plan(["card", "cvv"], {}, { suspect: true }), "card-block"),
    /are exposed/,
  );
});

test("the bank letter claims only what the plan holds", () => {
  const bank = (situation, facts) =>
    allLetters(true, "FR", situation, facts).find((l) => l.id === "bank").body;
  const all = { bank: true, notice: true };
  assert.match(bank("reported", all), /involves my bank details/);
  assert.match(bank("reported", all), /enclosed/);
  assert.doesNotMatch(bank("reported", { ...all, notice: false }), /enclosed/);
  assert.doesNotMatch(bank("reported", { ...all, bank: false }), /breach/);
  for (const s of ["excluded", "suspect", "unclear", "suspected"])
    assert.doesNotMatch(bank(s, all), /breach/, s);
  // The article cited covers the refund, not the blocking of later debits.
  const law = bank("reported", all)
    .split("\n")
    .find((l) => /Under /.test(l));
  assert.match(law, /business day\. Please also block/);
});
test("the UK erasure request mentions the possible extension", () => {
  const body = allLetters(true, "UK", "reported").find(
    (l) => l.id === "erasure",
  ).body;
  assert.match(body, /extend by two months/);
});

test("copied access is closed on every device", () => {
  assert.match(steps(plan(["session"]), "session"), /every device, this one/);
});
test("a leaked second factor is rebuilt, and other accounts get one", () => {
  for (const id of ["totp", "recovery"]) {
    const p = plan(["password", id]);
    assert.ok(p.actions.some((a) => a.id === id));
    // The affected account is not named twice.
    assert.match(steps(p, "mfa"), /your email account/i);
    assert.doesNotMatch(steps(p, "mfa"), /affected account/);
  }
});
test("not knowing about critical data still leads to harmless steps", () => {
  const every = [...sensitive];
  for (const id of every)
    for (const country of ["FR", "EU", "UK", "US", "CA", "CH", "XX"])
      for (const en of [true, false]) {
        const p = plan(
          [],
          { country },
          { unresolved: true, unknown: [id] },
          en,
        );
        const card = p.actions.find((a) => a.id === "doubt");
        assert.ok(card?.steps.length, id);
        assert.ok(p.rank >= 1, id);
        // Nothing costly on a guess: no blocked card, no moved funds.
        assert.ok(!p.actions.some((a) => /card-block|wallet|pin/.test(a.id)));
        assert.doesNotMatch(
          card.action,
          /transférez|move your funds|opposition/,
        );
      }
  // Known to be exposed: the real action replaces the precaution.
  const both = plan(["password"], {}, { unresolved: true, unknown: ["email"] });
  assert.ok(!both.actions.some((a) => a.id === "doubt"));
});
test("whatever was installed is dealt with before any password", () => {
  const p = plan(["password"], { phished: true });
  assert.equal(p.actions[0].id, "phished");
  assert.match(p.actions[0].steps[0], /another device/);
});
test("a message that looks like a scam never triggers a crypto transfer", () => {
  const suspect = plan(["wallet"], {}, { suspect: true });
  assert.doesNotMatch(steps(suspect, "wallet"), /move your funds/);
  assert.match(steps(plan(["wallet"]), "wallet"), /move your funds/);
  assert.match(steps(suspect, "wallet"), /someone sends you/);
});
test("an account in someone else’s hands gets recovery steps", () => {
  for (const origin of [{}, { purpose: "prevention" }]) {
    const p = plan(["email"], { fraud: true }, origin);
    assert.match(steps(p, "hacked"), /recovery steps/);
  }
  assert.match(
    steps(plan([], { fraud: true, country: "US" }), "report-us"),
    /IdentityTheft\.gov/,
  );
});
test("a phone PIN still matters once the card is blocked", () => {
  const p = plan(["pin"], { blocked: true });
  assert.match(steps(p, "pin"), /Phone or SIM PIN/);
  assert.doesNotMatch(steps(p, "pin"), /ask your bank/);
});
test("where to report follows the country, not the language", () => {
  const where = (country, en) =>
    steps(plan(["card"], { phished: true, country }, {}, en), "phished");
  assert.match(where("FR", true), /33700/);
  assert.match(where("US", false), /reportfraud\.ftc\.gov/);
  assert.match(where("UK", false), /7726/);
  for (const c of ["EU", "XX", "CH", "CA"])
    for (const en of [true, false])
      assert.doesNotMatch(where(c, en), /33700|ftc\.gov|7726/, c);
});
test("each covered country has its own credit advice", () => {
  const ids = (country, origin) =>
    plan(["passport"], { country }, origin).actions.map((a) => a.id);
  const own = {
    US: "freeze",
    CA: "alert-ca",
    UK: "credit-uk",
    CH: "credit-ch",
    EU: "credit-eu",
  };
  for (const [country, id] of Object.entries(own))
    for (const other of Object.values(own))
      assert.equal(ids(country).includes(other), other === id, country + other);
  assert.ok(!ids("FR").includes("credit-eu"));
  assert.ok(
    ids("US", { purpose: "prevention", watch: ["passport"] }).includes(
      "freeze",
    ),
  );
  assert.equal(new Set(catalogue.map((c) => c.id)).size, catalogue.length);
});
test("newer sign-in words are known", () => {
  for (const [text, id] of [
    ["Vos clés d’accès ont été volées.", "passkey"],
    ["Your 2FA QR code was stolen.", "totp"],
    ["Le QR code de votre double authentification a fuité.", "totp"],
    ["Your password vault was copied.", "password"],
    ["Votre coffre-fort de mots de passe a été copié.", "password"],
    ["Your magic link was intercepted and stolen.", "token"],
    ["Vos liens de connexion ont été volés.", "token"],
    ["Your push notification token was exposed.", "device"],
  ])
    assert.deepEqual(Object.keys(read(text)), [id], text);
});
test("hostile text is analyzed in reasonable time", () => {
  judgeByRules("Votre IBAN a été volé.");
  for (const unit of ["-\n", "! ", "IBAN\n", "n est pas exact que ", "a.\n"]) {
    const text = unit.repeat(30000 / unit.length);
    const start = performance.now();
    judgeByRules(text);
    assert.ok(performance.now() - start < 4000, JSON.stringify(unit));
  }
});
test("money leaving now comes before checking a suspicious message", () => {
  const p = plan(["email"], { fraud: true }, { suspect: true });
  assert.equal(p.actions[0].id, "respond");
  assert.ok(p.actions.some((a) => a.id === "scope"));
});
test("a card with its PIN is blocked, a full number alone is replaced", () => {
  assert.ok(steps(plan(["card", "pin"]), "card-block"));
  assert.match(steps(plan(["card", "expiry"]), "card"), /replace the card/);
});
test("a licence or tax number left unknown keeps its precautions", () => {
  for (const id of ["licence", "tax", "question"])
    assert.ok(steps(plan([], {}, { unknown: [id] }), "doubt"), id);
  assert.match(
    steps(plan([], { country: "US" }, { unknown: ["licence"] }), "doubt"),
    /freeze your credit/,
  );
});
