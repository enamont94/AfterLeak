import { critical } from "./lib/critical.ts";
import { taxonomy } from "./taxonomy.ts";
import {
  recommend,
  type Action,
  type Age,
  type Country,
  type Purpose,
} from "./remediation.ts";
export type { Action, Age, Country, Purpose } from "./remediation.ts";
export type Context = {
  fraud: boolean;
  reuse: boolean;
  secured: boolean;
  phished: boolean;
  /** The card is already blocked or replaced. */
  blocked: boolean;
  /** Two-factor authentication is already on. */
  mfa: boolean;
  /** The person does not know whether other data was affected. */
  unsure: boolean;
  age: Age;
  country: Country;
};
export const riskVersion = "4.1.0";

type Pair = readonly [fr: string, en: string];
export const levels: readonly Pair[] = [
  ["Information", "Information"],
  ["Vigilance", "Caution"],
  ["Modéré", "Moderate"],
  ["Élevé", "High"],
  ["Prioritaire", "Priority"],
];
/** Level 0-4 is an editorial priority. It is never a probability. */
export type Risk = {
  id: string;
  rank: number;
  level: string;
  title: string;
  why: string;
  /** What it could lead to, in a few words. */
  harm: string;
  /** Data that triggers it: category ids, then their names. */
  ids: string[];
  triggers: string[];
  aggravators: string[];
  /** The aggravators rely on data nobody has confirmed as exposed. */
  conditional: boolean;
  unknowns: string[];
  /** True when the level relies on data that is only possibly exposed. */
  uncertain: boolean;
  actions: string[];
};

const set = (s: string) => s.split(" ");
const groups = {
  person: set("name firstname identity"),
  papers: set(
    "passport idcard licence residence identity signature biometric birthcert",
  ),
  secret: set("password hash"),
  access: set("token session refresh apikey privatekey"),
  second: set("totp recovery otp"),
  card: set("card cvv"),
  account: set("iban bank bic"),
  admin: set("ssn tax insurance mutual payslip income proof benefits claim"),
  money: set("transactions balance loan savings creditscore invoice"),
  work: set(
    "employer workaddress payslip contract jobtitle employeeid evaluation cv absences",
  ),
  intimate: set(
    "health messages prescription intimate genetic recordings judicial",
  ),
  habits: set(
    "purchases preferences travel loyalty support customerid student grades vehicle claim absences cv jobtitle employeeid social contacts emergency gender photo",
  ),
  context: set(
    "contract employer payslip income health messages iban bank card history family insurance mutual transactions balance loan savings purchases travel support customerid claim benefits student appointments invoice",
  ),
};
// [data, aggravated priority or 0 for text only, explanation]
type Aggravator = [string[], number, Pair];
type Rule = {
  id: string;
  title: Pair;
  harm: Pair;
  why: Pair;
  /** Any listed item triggers the risk at this level; the highest applies. */
  data: [string[], number][];
  /** All groups must be present. */
  combos?: [string[][], number][];
  more?: Aggravator[];
  unknown?: Pair[];
  actions: string[];
};
const g = groups;
const rules: Rule[] = [
  {
    id: "identity-theft",
    harm: [
      "Compte, crédit ou contrat ouvert à votre nom",
      "An account, loan or contract opened in your name",
    ],
    title: ["Usurpation d’identité", "Identity theft"],
    why: [
      "Ces éléments peuvent servir à ouvrir un compte ou un crédit, ou à constituer un dossier à votre nom.",
      "These items can support an account, loan or application opened in your name.",
    ],
    data: [
      [set("passport idcard licence residence identity biometric"), 3],
      [set("signature ssn tax proof birthcert"), 2],
      [set("photo cv vehicle student"), 1],
    ],
    combos: [
      [[g.person, set("birthdate"), set("address birthplace")], 2],
      [[g.person, set("ssn tax proof")], 3],
    ],
    more: [
      [
        set("proof"),
        3,
        [
          "Un justificatif de domicile complète un dossier frauduleux.",
          "A proof of address completes a fraudulent application.",
        ],
      ],
      [
        set("biometric"),
        0,
        [
          "Une donnée biométrique ne peut pas être changée.",
          "Biometric data cannot be changed.",
        ],
      ],
    ],
    unknown: [
      [
        "Copie complète du document ou simple numéro ?",
        "Was it a full copy of the document or only its number?",
      ],
    ],
    actions: set(
      "identity freeze alert-ca credit-uk credit-ch credit-eu ficoba plate watch90 phishing",
    ),
  },
  {
    id: "bank-fraud",
    harm: [
      "Prélèvement que vous n’avez pas autorisé",
      "A direct debit you never approved",
    ],
    title: ["Fraude bancaire", "Bank fraud"],
    why: [
      "Ces références ne donnent pas accès à votre compte. Un IBAN peut toutefois faciliter un prélèvement que vous n’avez pas autorisé.",
      "These references do not open your account. An IBAN can still help someone set up a direct debit you never approved.",
    ],
    data: [
      [set("iban bank"), 2],
      [set("bic"), 1],
    ],
    more: [
      [
        [...g.person, "address"],
        0,
        [
          "Votre identité, associée à l’IBAN, rend un faux mandat plus crédible.",
          "Your identity next to the IBAN makes a forged mandate more credible.",
        ],
      ],
      [
        set("signature"),
        3,
        [
          "Une signature copiée peut accompagner un faux mandat.",
          "A copied signature can accompany a forged mandate.",
        ],
      ],
    ],
    actions: set("bank bank-list statement phishing"),
  },
  {
    id: "card-fraud",
    harm: [
      "Achat à distance avec votre carte",
      "A remote purchase with your card",
    ],
    title: ["Fraude à la carte", "Card fraud"],
    why: [
      "Un numéro de carte peut servir à des achats à distance, surtout avec la date d’expiration et le cryptogramme.",
      "A card number can be used for remote purchases, above all with its expiry date and security code.",
    ],
    data: [
      [set("card"), 3],
      [set("cvv expiry pin"), 1],
    ],
    combos: [
      [[set("card"), set("cvv")], 4],
      [[set("card"), set("pin")], 4],
    ],
    more: [
      [
        set("expiry"),
        0,
        [
          "La date d’expiration est aussi concernée.",
          "The expiry date is also affected.",
        ],
      ],
      [
        set("pin"),
        0,
        [
          "Avec le code, une carte volée ou copiée permet des retraits.",
          "With the PIN, a stolen or copied card allows cash withdrawals.",
        ],
      ],
    ],
    unknown: [
      ["Numéro complet ou partiel ?", "Was the number complete or truncated?"],
    ],
    actions: set("card card-block pin statement phishing"),
  },
  {
    id: "account-takeover",
    harm: [
      "Compte utilisé ou verrouillé par un tiers",
      "Your account used or locked by someone else",
    ],
    title: ["Prise de contrôle de compte", "Account takeover"],
    why: [
      "Un tiers pourrait se connecter à votre place ou détourner la récupération du compte.",
      "Someone could sign in as you or abuse account recovery.",
    ],
    data: [
      [set("password token session refresh apikey privatekey recovery"), 3],
      [set("hash question totp passkey"), 2],
      [set("otp"), 1],
    ],
    combos: [
      [[set("password"), set("email username")], 4],
      [[set("password hash"), set("totp recovery")], 4],
      // Open access and no way for the person to notice it.
      [[set("session refresh"), set("token email username")], 4],
    ],
    more: [
      [
        set("totp recovery"),
        0,
        [
          "Le second facteur est touché : la double authentification ne protège plus ce compte.",
          "The second factor is affected: two-factor authentication no longer protects this account.",
        ],
      ],
      [
        set("session token refresh"),
        0,
        [
          "Un accès déjà ouvert n’a besoin ni du mot de passe ni du code.",
          "Access that is already open needs neither the password nor the code.",
        ],
      ],
      [
        set("apikey privatekey"),
        0,
        [
          "Une clé reste valable tant qu’elle n’est pas révoquée.",
          "A key stays valid until it is revoked.",
        ],
      ],
    ],
    unknown: [
      [
        "Votre mot de passe était-il lisible ou stocké sous forme d’empreinte ?",
        "Was your password readable or stored as a hash?",
      ],
    ],
    actions: set(
      "password session totp recovery passkey keys apps question code mfa",
    ),
  },
  {
    id: "credential-stuffing",
    harm: [
      "Vos autres comptes ouverts avec le même mot de passe",
      "Your other accounts opened with the same password",
    ],
    title: [
      "Réutilisation de vos identifiants ailleurs",
      "Reuse of your credentials elsewhere",
    ],
    why: [
      "Des robots essaient automatiquement les couples identifiant et mot de passe sur d’autres sites.",
      "Bots automatically try leaked sign-in pairs on other websites.",
    ],
    data: [[g.secret, 1]],
    unknown: [
      [
        "Utilisez-vous ce mot de passe sur un autre service ?",
        "Do you use this password on another service?",
      ],
    ],
    actions: set("reuse password mfa"),
  },
  {
    id: "wallet-theft",
    harm: ["Portefeuille vidé", "An emptied wallet"],
    title: ["Vol de cryptomonnaies", "Crypto theft"],
    why: [
      "Une phrase secrète exposée suffit à vider un portefeuille. Une adresse seule ne le permet pas.",
      "An exposed seed phrase is enough to empty a wallet. An address alone is not.",
    ],
    data: [[set("wallet"), 3]],
    unknown: [
      [
        "La phrase secrète est-elle touchée, ou seulement l’adresse ?",
        "Was the seed phrase affected, or only the address?",
      ],
    ],
    actions: set("wallet phishing"),
  },
  {
    id: "phishing",
    harm: [
      "Identifiants ou paiement donnés à un faux site",
      "Credentials or money given to a fake site",
    ],
    title: ["Hameçonnage ciblé par e-mail", "Targeted email phishing"],
    why: [
      "Un message frauduleux qui cite des informations exactes paraît plus crédible.",
      "A fraudulent message that quotes accurate details looks more credible.",
    ],
    data: [[set("email username social contacts"), 1]],
    combos: [[[set("email"), g.context], 2]],
    more: [
      [
        g.person,
        0,
        [
          "Le message peut vous appeler par votre nom.",
          "The message can address you by name.",
        ],
      ],
    ],
    actions: set("phishing scope"),
  },
  {
    id: "smishing",
    harm: [
      "Paiement ou carte donnés à un faux service",
      "Money or card details given to a fake service",
    ],
    title: ["Faux SMS", "Fraudulent text messages"],
    why: [
      "Votre numéro peut recevoir de faux messages de livraison, d’amende ou de banque.",
      "Your number can receive fake delivery, fine or bank messages.",
    ],
    data: [[set("phone"), 1]],
    more: [
      [
        set("address contract"),
        0,
        [
          "Une adresse ou un contrat connu rend le faux message plus précis.",
          "A known address or contract makes the message more precise.",
        ],
      ],
    ],
    actions: set("phishing"),
  },
  {
    id: "vishing",
    harm: [
      "Virement ou code obtenu au téléphone",
      "A transfer or code obtained by phone",
    ],
    title: ["Faux conseiller au téléphone", "Phone impersonation"],
    why: [
      "Un appelant peut se faire passer pour votre banque et citer des détails exacts pour vous convaincre.",
      "A caller can pose as your bank and quote accurate details to convince you.",
    ],
    data: [[[...set("phone cardpartial calls"), ...g.money], 1]],
    combos: [
      [[set("phone"), [...g.account, ...g.card]], 3],
      [[set("phone"), g.money], 2],
    ],
    more: [
      [
        [...g.account, ...g.card],
        0,
        [
          "Citer votre IBAN ou votre carte ne prouve pas que l’appel vient de la banque.",
          "Quoting your IBAN or card does not prove the call comes from the bank.",
        ],
      ],
    ],
    actions: set("phishing bank"),
  },
  {
    id: "sim-swap",
    harm: [
      "Ligne coupée, codes reçus par un tiers",
      "Your line cut off, your codes sent to someone else",
    ],
    title: ["Détournement de votre ligne mobile", "SIM swap"],
    why: [
      "Avec assez d’informations, un fraudeur peut demander une nouvelle SIM et recevoir vos codes.",
      "With enough details, a fraudster can request a new SIM and receive your codes.",
    ],
    data: [],
    combos: [
      [[set("phone"), [...g.papers, "birthdate", "ssn"]], 2],
      [[set("phone"), g.papers, g.account], 3],
    ],
    actions: set("phone mfa"),
  },
  {
    id: "admin-fraud",
    harm: ["Aide ou remboursement détourné", "Benefits or refunds diverted"],
    title: ["Fraude administrative ou sociale", "Benefit or tax fraud"],
    why: [
      "Ces données servent dans les démarches de santé, d’impôts ou d’emploi et peuvent appuyer une fausse demande.",
      "These details are used in health, tax or employment procedures and can support a false claim.",
    ],
    data: [[g.admin, 2]],
    combos: [[[set("ssn tax"), g.papers], 3]],
    actions: set("identity reimbursements records phishing"),
  },
  {
    id: "social-engineering",
    harm: [
      "Demande crédible à laquelle vous cédez",
      "A believable request you give in to",
    ],
    title: ["Manipulation ciblée", "Social engineering"],
    why: [
      "Des détails sur votre vie ou votre travail aident un escroc à construire un scénario crédible.",
      "Details about your life or work help a scammer build a believable story.",
    ],
    data: [
      [
        [
          ...set(
            "name firstname birthdate birthplace nationality employer workaddress contract income payslip family history evaluation",
          ),
          ...g.habits,
          ...g.money,
        ],
        1,
      ],
    ],
    combos: [
      [[set("address"), set("family")], 3],
      [[[...g.secret, "username"], set("employer workaddress")], 3],
    ],
    more: [
      [
        g.work,
        0,
        [
          "Votre employeur peut aussi être visé à travers vous.",
          "Your employer may also be targeted through you.",
        ],
      ],
    ],
    actions: set("phishing work"),
  },
  {
    id: "extortion",
    harm: [
      "Pression ou menace de publication",
      "Pressure or a threat to publish",
    ],
    title: ["Chantage", "Extortion"],
    why: [
      "Des informations intimes peuvent être utilisées pour faire pression. Beaucoup de messages de chantage bluffent.",
      "Intimate information can be used as leverage. Many extortion messages are bluffs.",
    ],
    data: [
      [g.intimate, 2],
      [set("history photo evaluation"), 1],
    ],
    actions: set("extortion privacy"),
  },
  {
    id: "privacy",
    harm: ["Vie privée connue de tiers", "Private life known to others"],
    title: ["Atteinte à la vie privée", "Loss of privacy"],
    why: [
      "Ces informations révèlent votre intimité ou vos habitudes, même sans fraude.",
      "These details reveal your private life or habits, even without fraud.",
    ],
    data: [
      [g.intimate, 3],
      [
        set(
          "location family history insurance mutual disability appointments calls photo transactions balance evaluation",
        ),
        2,
      ],
      [
        [
          ...set(
            "address ip device mac software logs birthdate income payslip gender nationality",
          ),
          ...g.habits,
          ...g.money,
        ],
        1,
      ],
    ],
    combos: [[[set("address"), set("family")], 3]],
    actions: set("privacy records phishing"),
  },
];

export type Origin = {
  unresolved: boolean;
  /** Items the person cannot tell about. */
  unknown?: readonly string[];
  /** Those of them the person was asked about and did not answer. */
  unanswered?: readonly string[];
  notice: boolean;
  suspect: boolean;
  purpose?: Purpose;
  /** Data to protect when no breach is claimed. */
  watch?: string[];
};
/** Without a breach nothing is at a level: only what a leak would allow. */
const calm = 1;
export function assess(
  en: boolean,
  confirmed: string[],
  possible: string[],
  context: Context,
  /** Anything still unknown or contradictory calls for a question. */
  origin: Origin = { unresolved: false, notice: true, suspect: false },
): { rank: number; level: string; risks: Risk[]; actions: Action[] } {
  const lang = en ? 1 : 0;
  const old = context.age === "months" || context.age === "old";
  const onlyCodes = (known: Set<string>) =>
    known.has("otp") &&
    ![...g.secret, ...g.access, ...set("totp recovery passkey question")].some(
      (k) => known.has(k),
    );
  const certain = new Set(confirmed);
  const incident = (origin.purpose ?? "incident") === "incident";
  const all = new Set(
    incident ? [...confirmed, ...possible] : (origin.watch ?? []),
  );
  if (!incident) certain.clear();
  const label = new Map(taxonomy.map((x) => [x.id, en ? x.en : x.fr]));
  const risks: Risk[] = [];
  for (const rule of rules) {
    const score = (known: Set<string>) => {
      const has = (keys: string[]) => keys.some((k) => known.has(k));
      let n = 0;
      for (const [keys, rank] of rule.data)
        if (has(keys)) n = Math.max(n, rank);
      for (const [parts, rank] of rule.combos ?? [])
        if (parts.every(has)) n = Math.max(n, rank);
      if (n)
        for (const [keys, rank] of rule.more ?? [])
          if (has(keys)) n = Math.max(n, rank);
      return n;
    };
    const sure = score(certain);
    const maybe = score(all);
    if (!maybe) continue;
    // A possible exposure stays actionable, one step below a reported one.
    let rank = Math.max(sure, maybe > sure ? Math.max(1, maybe - 1) : 0);
    const exposedSecret = g.secret.some((k) => all.has(k));
    if (rule.id === "credential-stuffing" && context.reuse) rank = 4;
    // A blocked card can no longer be used; its details still help scammers.
    if (rule.id === "card-fraud" && context.blocked) rank = Math.min(rank, 1);
    if (
      rule.id === "account-takeover" &&
      context.secured &&
      !g.access.some((k) => all.has(k))
    )
      rank = Math.min(rank, 2);
    // Known for months or years: urgency has passed, the exposure has not.
    if (rule.id === "account-takeover" && old && onlyCodes(all)) rank = 1;
    if (!incident && origin.purpose !== "password") rank = calm;
    if (origin.purpose === "password")
      rank = rule.id === "credential-stuffing" ? (context.reuse ? 3 : 2) : 0;
    if (!rank) continue;
    const relevant = new Set([
      ...rule.data.flatMap(([keys]) => keys),
      ...(rule.combos ?? [])
        .filter(([parts]) => parts.every((p) => p.some((k) => all.has(k))))
        .flatMap(([parts]) => parts.flat()),
    ]);
    const exposedIds = [...relevant].filter((k) => all.has(k));
    const aggravators = (rule.more ?? [])
      .filter(([keys]) => keys.some((k) => all.has(k)))
      .map(([, , text]) => text[lang]);
    if (rule.id === "credential-stuffing" && context.reuse)
      aggravators.push(
        en
          ? "You said you reused this password."
          : "Vous avez indiqué avoir réutilisé ce mot de passe.",
      );
    if (
      rule.id === "account-takeover" &&
      all.has("password") &&
      all.has("email")
    )
      aggravators.push(
        en
          ? "The email address and password are exposed together."
          : "L’adresse e-mail et le mot de passe sont exposés ensemble.",
      );
    if (rule.id === "account-takeover" && context.mfa && !all.has("totp"))
      aggravators.push(
        en
          ? "Two-factor authentication, which you already use, limits this risk."
          : "La double authentification, déjà active chez vous, limite ce risque.",
      );
    const unknowns = (rule.unknown ?? []).map((x) => x[lang]);
    // Nothing leaked: what would make it worse would read as a statement.
    if (!incident) {
      aggravators.length = 0;
      unknowns.length = 0;
    }
    risks.push({
      id: rule.id,
      rank,
      level: levels[rank][lang],
      title: rule.title[lang],
      why: rule.why[lang],
      harm: rule.harm[lang],
      ids: exposedIds,
      triggers: exposedIds.map((k) => label.get(k) ?? k),
      aggravators,
      conditional: origin.suspect || exposedIds.some((k) => !certain.has(k)),
      unknowns:
        rule.id === "credential-stuffing" && (context.reuse || !exposedSecret)
          ? []
          : unknowns,
      uncertain: incident && maybe > sure,
      actions: rule.actions,
    });
  }
  if (context.fraud)
    risks.push({
      id: "reported-misuse",
      rank: 4,
      level: levels[4][lang],
      title: en
        ? "Suspicious activity you reported"
        : "Anomalie que vous avez signalée",
      why: en
        ? "You noticed something abnormal. Handle it before anything else."
        : "Vous avez constaté une anomalie. Traitez-la avant tout le reste.",
      harm: en ? "Misuse already under way" : "Utilisation déjà en cours",
      ids: [],
      triggers: [],
      aggravators: [],
      conditional: false,
      unknowns: [],
      uncertain: false,
      actions: ["respond", "hacked"],
    });
  if (context.phished)
    risks.push({
      id: "answered-scam",
      rank: 4,
      level: levels[4][lang],
      title: en
        ? "Data you gave to a suspicious message"
        : "Données transmises à un message suspect",
      why: en
        ? "Whatever you typed, sent or installed may already be in use."
        : "Ce que vous avez saisi, envoyé ou installé peut déjà être utilisé.",
      harm: en
        ? "Immediate use of what you gave"
        : "Utilisation immédiate de ce que vous avez donné",
      ids: [],
      triggers: [],
      aggravators: [],
      conditional: false,
      unknowns: [],
      uncertain: false,
      actions: ["phished"],
    });
  risks.sort((a, b) => b.rank - a.rank);
  // Not knowing about a password or a card is no reason to do nothing.
  const doubt = incident
    ? (origin.unknown ?? []).filter(
        (k) =>
          (critical.has(k) || /^(?:licence|tax|question)$/.test(k)) &&
          !all.has(k),
      )
    : [];
  const rank = Math.max(doubt.length ? 1 : 0, ...risks.map((r) => r.rank));
  const actions = recommend(
    en,
    all,
    origin.unresolved ||
      context.unsure ||
      possible.some((k) => !certain.has(k)),
    {
      ...context,
      purpose: origin.purpose,
      notice: origin.notice,
      suspect: origin.suspect,
      doubt,
      unanswered: doubt.some((k) => origin.unanswered?.includes(k)),
      // The full card, with its code, justifies replacement without waiting.
      // Not on the word of a message that looks like a scam.
      cardComplete:
        certain.has("card") &&
        (certain.has("cvv") || certain.has("pin")) &&
        !origin.suspect,
    },
  );
  const ids = new Set(actions.map((a) => a.id));
  for (const risk of risks)
    risk.actions = risk.actions.filter((id) => ids.has(id));
  return { rank, level: levels[rank][lang], risks, actions };
}
