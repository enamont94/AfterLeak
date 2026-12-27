// Versioned remediation knowledge. Each entry links its source; see docs/ENGINES.md.
export const policyVersion = "5.0.0";
type Pair = readonly [fr: string, en: string];
export type Action = {
  id: string;
  /** Index in `horizons`. */
  when: number;
  priority: string;
  category: string;
  title: string;
  steps: string[];
  /** Steps joined for text exports. */
  action: string;
  reason: string;
  verify: string;
  limits: string;
  jurisdiction: string;
  source: string;
  checkedOn: string;
  /** How far the source backs this advice. */
  backing: Backing;
  letter?: string;
};
/**
 * "read": the page was read and covers the advice. "part": only sections of a
 * long guide were read. "unread": nobody could check the page automatically.
 * "partial": the page was read and covers only part of the advice.
 * "practice": common practice, the page covers the subject but not this step.
 */
export type Backing = "read" | "part" | "partial" | "unread" | "practice";
/** What the reader of a plan needs to know about the source of an advice. */
export const backed = (
  { backing, checkedOn }: Pick<Action, "backing" | "checkedOn">,
  en: boolean,
) =>
  ({
    read: [`page lue le ${checkedOn}`, `page read on ${checkedOn}`],
    part: [
      `guide lu en partie le ${checkedOn}`,
      `guide partly read on ${checkedOn}`,
    ],
    partial: [
      `page lue le ${checkedOn}, elle couvre une partie du conseil`,
      `page read on ${checkedOn}, it covers part of the advice`,
    ],
    unread: [
      "lien officiel, contenu non vérifié",
      "official link, content not checked",
    ],
    practice: [
      "usage courant, non détaillé sur cette page",
      "common practice, not detailed on this page",
    ],
  })[backing][en ? 1 : 0];
export const horizons: readonly Pair[] = [
  // An order, not a deadline: no source sets a number of hours or days. A
  // legal deadline, when there is one, is written in the action itself.
  ["Maintenant", "Now"],
  ["Aujourd’hui", "Today"],
  ["Cette semaine", "This week"],
  ["Dans les prochaines semaines", "In the coming weeks"],
  ["Plus tard", "Later"],
  ["En continu", "Ongoing"],
];
/**
 * Address, date and, when the page could not be read in full that day, why:
 * "unread" (it refuses automated reading or was down: a person must open it)
 * or "part" (long guide, only the relevant sections were read).
 */
export const sources = {
  breach: [
    "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/que-faire-en-cas-de-fuite-de-donnees-personnelles",
    "2026-12-23",
  ],
  account: [
    "https://www.cnil.fr/fr/prevenir-reperer-et-reagir-face-au-piratage-de-ses-comptes-sociaux",
    "2026-12-23",
  ],
  identity: [
    "https://www.cnil.fr/fr/comment-reagir-face-une-usurpation-didentite",
    "2026-12-23",
  ],
  iban: [
    "https://www.cnil.fr/fr/fuite-de-donnees-sur-internet-et-vol-de-votre-iban-comment-vous-proteger-si-vous-etes-concerne",
    "2026-12-23",
  ],
  debit: [
    "https://www.service-public.gouv.fr/particuliers/vosdroits/F20752",
    "2026-12-23",
  ],
  ficoba: [
    "https://www.service-public.gouv.fr/particuliers/vosdroits/F2233",
    "2026-12-23",
  ],
  card: [
    "https://www.service-public.gouv.fr/particuliers/vosdroits/F31324",
    "2026-12-23",
  ],
  health: [
    "https://www.cnil.fr/fr/violation-de-donnees-de-deux-operateurs-de-tiers-payant-la-cnil-ouvre-une-enquete-et-rappelle-aux",
    "2026-12-23",
  ],
  auth: [
    "https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf#page=37",
    "2026-12-23",
    "part",
  ],
  passwords: [
    "https://www.cnil.fr/fr/conseils-fuite-vol-donnees",
    "2026-12-23",
  ],
  help: ["https://17cyber.gouv.fr/", "2026-12-23"],
  secrets: [
    "https://pages.nist.gov/800-63-4/sp800-63b.html",
    "2026-12-23",
    "part",
  ],
  code: [
    "https://consumer.ftc.gov/consumer-alerts/2024/03/whats-verification-code-why-would-someone-ask-me-it",
    "2026-12-23",
  ],
  wallet: ["https://www.bacs.admin.ch/fr/26w33-fr", "2026-12-23"],
  blackmail: [
    "https://www.ncsc.gov.uk/guidance/sextortion-scams-how-to-protect-yourself",
    "2026-12-23",
  ],
  watermark: [
    "https://www.cnil.fr/fr/location-dun-bien-immobilier-quels-justificatifs",
    "2026-12-23",
  ],
  plate: [
    "https://www.service-public.gouv.fr/particuliers/vosdroits/F34375",
    "2026-12-23",
  ],
  uk: ["https://www.ncsc.gov.uk/guidance/data-breaches", "2026-12-23"],
  canada: [
    "https://www.priv.gc.ca/en/privacy-topics/identities/identity-theft/guide_idt/",
    "2026-12-23",
  ],
  swiss: ["https://www.bacs.admin.ch/fr/piratage-fuite", "2026-12-23"],
  scam: [
    "https://www.cnil.fr/fr/spam-phishing-arnaques-signaler-pour-agir",
    "2026-12-23",
  ],
  tricked: [
    "https://www.ncsc.gov.uk/collection/phishing-scams/what-to-do",
    "2026-12-23",
  ],
  keys: [
    "https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-57pt1r5.pdf",
    "2026-12-23",
    "part",
  ],
  ukcredit: [
    "https://stopthinkfraud.campaign.gov.uk/recovery-from-fraud/recovering-losses/what-to-do-if-your-identity-has-been-stolen/",
    "2026-12-23",
  ],
  swisscredit: [
    "https://www.edoeb.admin.ch/fr/credit-et-encaissement",
    "2026-12-23",
  ],
  eucredit: [
    "https://www.dataprotection.ie/en/faqs/access-and-rectification/how-can-i-get-my-credit-ratingcredit-history",
    "2026-12-23",
  ],
  hacked: [
    "https://www.ncsc.gov.uk/guidance/recovering-a-hacked-account",
    "2026-12-23",
  ],
  pin: [
    "https://www.consumerfinance.gov/archive/blog/four-steps-you-can-take-if-you-think-your-credit-or-debit-card-data-was-hacked/",
    "2026-12-23",
  ],
  freeze: [
    "https://consumer.ftc.gov/articles/credit-freezes-and-fraud-alerts",
    "2026-12-23",
  ],
  usbank: [
    "https://www.consumerfinance.gov/ask-cfpb/how-do-i-get-my-money-back-after-i-discover-an-unauthorized-transaction-or-money-missing-from-my-bank-account-en-1017/",
    "2026-12-26",
  ],
  usid: [
    "https://www.consumerfinance.gov/ask-cfpb/what-do-i-do-if-i-think-i-have-been-a-victim-of-identity-theft-en-31/",
    "2026-12-26",
  ],
} as const;
/**
 * A page closer to the person than the French one: their country, or at least
 * their language. Never shown as covering everything: see docs/sources.
 */
const local: Partial<
  Record<Country, Partial<Record<keyof typeof sources, keyof typeof sources>>>
> = {
  UK: {
    breach: "uk",
    passwords: "uk",
    account: "hacked",
    identity: "ukcredit",
    iban: "tricked",
    debit: "tricked",
    card: "tricked",
    help: "tricked",
  },
  // The British page, in English, covers what the French one does.
  US: {
    breach: "uk",
    passwords: "uk",
    account: "hacked",
    identity: "usid",
    iban: "usbank",
    debit: "usbank",
    card: "usbank",
    help: "usid",
  },
  CA: {
    breach: "canada",
    identity: "canada",
    help: "canada",
    card: "canada",
    iban: "canada",
    debit: "canada",
  },
  CH: {
    breach: "swiss",
    passwords: "swiss",
    account: "swiss",
    help: "swiss",
  },
};
type Source = readonly [url: string, date: string, partly?: "unread" | "part"];
export type Situation = {
  fraud: boolean;
  reuse: boolean;
  secured: boolean;
  /** Clicked, replied or handed over data. */
  phished: boolean;
  country: Country;
  cardComplete: boolean;
  /** The case started from a message; suspect when scam signs were found. */
  notice: boolean;
  suspect: boolean;
  /** Steps the person says they already took. */
  blocked?: boolean;
  mfa?: boolean;
  /** How long ago the incident happened, when known. */
  age?: Age;
  purpose?: Purpose;
  /** Critical items the person cannot tell about. */
  doubt?: readonly string[];
  /** Some of them are questions left unanswered, not "I cannot tell". */
  unanswered?: boolean;
};
export type Country = "FR" | "EU" | "UK" | "US" | "CA" | "CH" | "XX";
export type Age = "" | "recent" | "months" | "old";
/**
 * Why the plan is made. Only "incident" is about a breach. "prevention" and
 * "password" never treat the person as a victim.
 */
export type Purpose = "incident" | "prevention" | "password";
type Facts = Situation & {
  has: (keys: string) => boolean;
  /** The person cannot tell whether one of these was affected. */
  doubts: (keys: string) => boolean;
  empty: boolean;
  pending: boolean;
};
type Entry = {
  id: string;
  when: number;
  source: keyof typeof sources;
  /** Where the procedure exists. ANY: general practice. */
  jurisdiction: Exclude<Country, "XX"> | "ANY";
  group: Pair;
  applies: (f: Facts) => boolean;
  title: Pair;
  steps: (f: Facts) => Pair[];
  why: Pair;
  verify: Pair;
  limits: Pair;
  letter?: string;
  /** The cited page does not cover the advice itself. */
  practice?: true;
  /** The cited page covers only part of it: see docs/sources. */
  partial?: true;
  /** When it comes sooner than usual for this person. */
  now?: (f: Facts) => boolean;
  /** Kept in a plan where no breach is claimed. Others are left out. */
  preventive?: true;
};
const secret = "password hash",
  access = "token session refresh",
  account = "iban bank bic",
  papers =
    "passport idcard licence residence birthcert identity signature biometric tax ssn proof";
const incident: Pair = ["Incident", "Incident"],
  bank: Pair = ["Banque", "Banking"],
  login: Pair = ["Compte", "Account"],
  identity: Pair = ["Identité", "Identity"],
  health: Pair = ["Santé", "Health"],
  privacy: Pair = ["Vie privée", "Privacy"];

// Where to report a scam message. Follows the country, never the language.
const reports: Record<Country, Pair> = {
  FR: [
    ". Signalez un e-mail à Signal Spam et un SMS au 33700.",
    ". Report an email to Signal Spam and a text message to 33700.",
  ],
  UK: [
    ". Transférez un e-mail à report@phishing.gov.uk et un SMS au 7726.",
    ". Forward an email to report@phishing.gov.uk and a text message to 7726.",
  ],
  US: [
    ". Signalez-le sur reportfraud.ftc.gov.",
    ". Report it at reportfraud.ftc.gov.",
  ],
  CA: [
    ". Signalez-le au Centre antifraude du Canada.",
    ". Report it to the Canadian Anti-Fraud Centre.",
  ],
  CH: [
    ". Signalez-le à l’Office fédéral de la cybersécurité.",
    ". Report it to the National Cyber Security Centre.",
  ],
  EU: [
    " et montrez-le à la police de votre pays.",
    " and show it to the police in your country.",
  ],
  XX: [
    " et montrez-le à la police de votre pays.",
    " and show it to the police in your country.",
  ],
};
const creditFile =
  "ssn tax licence passport idcard residence identity creditscore loan";
const credit = (f: Facts) =>
  f.has(creditFile) || (f.has("birthdate") && f.has("address"));

/** Free monitoring is worth taking, unless the message itself is doubtful. */
const offer = (f: Facts): Pair[] =>
  f.suspect
    ? []
    : [
        [
          "Si le message propose une surveillance gratuite : acceptez-la avant la date limite, en passant par un site ou un contact que vous avez trouvé vous-même.",
          "If the message offers free monitoring: sign up before the deadline, through a website or contact you found yourself.",
        ],
      ];
/** The stories a scammer is likely to tell, given what leaked. */
function pretexts(f: Facts): Pair[] {
  const stories: Pair[] = [];
  const when = (keys: string, story: Pair) => {
    if (f.has(keys)) stories.push(story);
  };
  when(`${account} card cardpartial balance transactions`, [
    "faux conseiller bancaire",
    "fake bank adviser",
  ]);
  when("purchases address loyalty", [
    "colis, commande ou remboursement",
    "parcel, order or refund",
  ]);
  when("health prescription insurance mutual appointments", [
    "faux organisme de santé",
    "fake health service",
  ]);
  when("ssn tax income", [
    "faux agent des impôts ou d’un organisme social",
    "fake tax or benefits officer",
  ]);
  when("customerid contract invoice", [
    "impayé ou contrat à renouveler",
    "unpaid bill or contract to renew",
  ]);
  when("employer employeeid jobtitle payslip", [
    "faux message de votre employeur",
    "fake message from your employer",
  ]);
  when("contacts emergency family", [
    "faux proche en difficulté",
    "fake relative in trouble",
  ]);
  return stories.length
    ? [
        [
          "Prétextes probables : " + stories.map((x) => x[0]).join(", ") + ".",
          "Likely stories: " + stories.map((x) => x[1]).join(", ") + ".",
        ],
      ]
    : [];
}

// Catalogue order is display order within a time window.
export const catalogue: readonly Entry[] = [
  {
    id: "respond",
    when: 0,
    source: "help",
    jurisdiction: "ANY",
    group: incident,
    applies: (f) => f.fraud,
    title: [
      "Traiter l’anomalie constatée",
      "Deal with the suspicious activity",
    ],
    steps: (f) => [
      [
        "Paiement ou débit inconnu : appelez votre banque au numéro inscrit sur votre carte ou dans son application. Si la carte est en cause, faites opposition tout de suite.",
        "Unknown payment or charge: call your bank on the number printed on your card or shown in its app. If the card is involved, have it blocked right away.",
      ],
      ...(f.country === "FR"
        ? ([
            [
              "Carte utilisée sur Internet alors que vous l’avez toujours : après l’opposition, signalez la fraude sur Perceval, depuis service-public.gouv.fr. Le récépissé facilite le remboursement.",
              "Card used online while you still have it: once it is blocked, report the fraud on Perceval, from service-public.gouv.fr. The receipt makes the refund easier.",
            ],
          ] as Pair[])
        : []),
      [
        "Conservez les preuves : captures, relevés, numéros, messages.",
        "Keep evidence: screenshots, statements, phone numbers, messages.",
      ],
      ...(f.has("phone")
        ? ([
            [
              "Téléphone sans réseau sans raison : appelez votre opérateur depuis un autre appareil, votre ligne a pu être détournée. Prévenez aussi la banque.",
              "Phone without service for no reason: call your carrier from another device, your line may have been hijacked. Tell your bank too.",
            ],
          ] as Pair[])
        : []),
      ...(credit(f)
        ? ([
            [
              "Crédit, compte ou contrat inconnu à votre nom : écrivez à l’organisme que vous n’en êtes pas l’auteur, demandez sa clôture et une confirmation écrite.",
              "Unknown loan, account or contract in your name: write to the company that you did not open it, ask it to close it and to confirm in writing.",
            ],
          ] as Pair[])
        : []),
      f.country === "FR"
        ? [
            "En cas de fraude, déposez plainte. Le 17Cyber oriente gratuitement les victimes.",
            "If fraud occurred, report it to the police. 17Cyber guides victims free of charge.",
          ]
        : [
            "En cas de fraude, déposez plainte auprès de la police.",
            "If fraud occurred, report it to the police.",
          ],
      [
        "Menace ou chantage : ne payez pas et ne répondez pas. Gardez les messages.",
        "Threat or blackmail: do not pay and do not reply. Keep the messages.",
      ],
    ],
    why: [
      "Une anomalie réelle passe avant la prévention.",
      "An actual incident comes before prevention.",
    ],
    verify: [
      "Signalement enregistré et preuves conservées.",
      "Report logged and evidence saved.",
    ],
    limits: [
      "En France, la banque doit en principe rembourser un paiement non autorisé au plus tard le jour ouvrable suivant votre signalement. Elle peut refuser si l’opposition est tardive ou si elle vous reproche une négligence grave. Ailleurs, les règles varient.",
      "In France, the bank must in principle refund an unauthorized payment by the end of the next working day after you report it. It may refuse if the card was blocked late or if it claims gross negligence. Elsewhere, rules vary.",
    ],
    letter: "bank",
  },
  {
    id: "hacked",
    when: 0,
    source: "hacked",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.fraud,
    title: [
      "Reprendre un compte utilisé par quelqu’un d’autre",
      "Take back an account someone else is using",
    ],
    steps: () => [
      [
        "Ouvrez vous-même le site ou l’application du service et suivez sa procédure de compte piraté ou de récupération.",
        "Open the service’s website or app yourself and follow its hacked account or recovery steps.",
      ],
      [
        "Changez le mot de passe de ce compte et de tous ceux qui utilisent le même, puis déconnectez les autres appareils.",
        "Change the password of that account and of every account using the same one, then sign out other devices.",
      ],
      [
        "Messagerie : supprimez les règles de transfert que vous n’avez pas créées. Prévenez vos contacts.",
        "Email account: delete forwarding rules you did not create. Warn your contacts.",
      ],
    ],
    why: [
      "Celui qui tient votre messagerie peut réinitialiser vos autres comptes.",
      "Whoever holds your email account can reset your other accounts.",
    ],
    verify: [
      "Vous seul êtes connecté au compte.",
      "You are the only one signed in to the account.",
    ],
    limits: [
      "Inutile si l’anomalie ne touche qu’une carte ou un compte bancaire.",
      "Not needed if the activity only concerns a card or bank account.",
    ],
  },
  {
    id: "doubt",
    when: 0,
    source: "breach",
    practice: true,
    jurisdiction: "ANY",
    group: incident,
    applies: (f) =>
      (!f.purpose || f.purpose === "incident") && !!f.doubt?.length,
    title: [
      "Se protéger pour les données incertaines",
      "Protect yourself where the data is uncertain",
    ],
    steps: (f) => {
      const list: Pair[] = [];
      if (f.unanswered)
        list.push([
          "Une question est restée sans réponse. Répondez-y dans « Corriger » : si la donnée est épargnée, cette action disparaît.",
          "A question was left unanswered. Answer it under “Correct”: if the item was spared, this action goes away.",
        ]);
      if (f.doubts(`${secret} question passkey`) && !f.has(secret))
        list.push([
          "Mot de passe : changez-le sur ce service, puis partout où vous utilisez le même. C’est utile même s’il n’a pas fuité.",
          "Password: change it on this service, then everywhere you use the same one. This helps even if it did not leak.",
        ]);
      if (
        f.doubts(`${access} otp totp recovery apikey privatekey`) &&
        !f.has(access)
      )
        list.push([
          "Accès au compte : déconnectez les autres appareils depuis ses réglages de sécurité.",
          "Account access: sign out other devices from its security settings.",
        ]);
      if (f.doubts(`${account} card cvv pin`))
        list.push([
          "Banque ou carte : vérifiez vos dernières opérations et signalez à la banque toute opération inconnue.",
          "Bank or card: check your latest transactions and report any unknown one to your bank.",
        ]);
      if (f.doubts("wallet"))
        list.push([
          "Portefeuille crypto : ne déplacez rien à la demande d’un message. Demandez à l’organisme s’il détenait votre phrase secrète.",
          "Crypto wallet: move nothing because a message says so. Ask the organization whether it held your seed phrase.",
        ]);
      if (f.doubts(papers))
        list.push(
          f.country === "US"
            ? [
                "Identité : gelez votre dossier auprès d’Equifax, Experian et TransUnion. C’est gratuit et réversible.",
                "Identity: freeze your credit at Equifax, Experian and TransUnion. It is free and reversible.",
              ]
            : [
                "Identité : gardez le message reçu. Méfiez-vous de tout courrier de crédit ou d’abonnement que vous n’avez pas demandé.",
                "Identity: keep the message you received. Be wary of any letter about credit or a subscription you did not request.",
              ],
        );
      if (f.doubts("health"))
        list.push([
          "Santé : méfiez-vous d’un message qui cite un soin ou un remboursement.",
          "Health: be wary of a message that mentions care or a refund.",
        ]);
      return list;
    },
    why: [
      "On ne sait pas si ces données ont fuité : cela ne veut pas dire qu’elles sont à l’abri.",
      "It is not known whether this data leaked: that does not mean it is safe.",
    ],
    verify: ["Précautions prises.", "Precautions taken."],
    limits: [
      "Ces gestes ne supposent pas que la fuite est réelle. Les mesures plus lourdes attendent la réponse de l’organisme.",
      "These steps do not assume the leak is real. Heavier measures wait for the organization’s answer.",
    ],
  },
  {
    id: "phished",
    when: 0,
    source: "tricked",
    jurisdiction: "ANY",
    group: incident,
    applies: (f) => f.phished,
    title: [
      "Bloquer ce que vous avez transmis",
      "Lock down what you handed over",
    ],
    steps: (f) => [
      // First: whatever is typed on an infected device is stolen again.
      [
        "Fichier ouvert ou logiciel installé : coupez Internet sur cet appareil et n’y tapez plus aucun mot de passe. Faites la suite depuis un autre appareil, puis nettoyez celui-ci avec un antivirus ou réinitialisez-le.",
        "File opened or software installed: disconnect that device from the internet and type no password on it. Do the rest from another device, then clean this one with an antivirus or reset it.",
      ],
      [
        "Carte ou compte bancaire : appelez votre banque maintenant, au numéro inscrit sur votre carte. Si vous avez donné le numéro de carte, demandez l’opposition.",
        "Card or bank account: call your bank now, using the number on your card. If you gave the card number, ask to block the card.",
      ],
      [
        "Mot de passe : changez-le partout où il sert, puis déconnectez les autres appareils.",
        "Password: change it everywhere you use it, then sign out other devices.",
      ],
      [
        "Gardez le message comme preuve" + reports[f.country][0],
        "Keep the message as evidence" + reports[f.country][1],
      ],
    ],
    why: [
      "Les fraudeurs peuvent utiliser ces informations très vite.",
      "Scammers can use these details very quickly.",
    ],
    verify: [
      "Banque prévenue et accès changés.",
      "Bank informed and credentials changed.",
    ],
    limits: [
      "Un code de validation déjà transmis peut avoir servi. Demandez à la banque de vérifier.",
      "A confirmation code you shared may already have been used. Ask the bank to check.",
    ],
    letter: "bank",
  },
  {
    id: "card-block",
    when: 0,
    source: "card",
    jurisdiction: "ANY",
    group: bank,
    applies: (f) => f.cardComplete && !f.blocked,
    title: ["Bloquer et remplacer votre carte", "Block and replace your card"],
    steps: () => [
      [
        "Le numéro et un code de la carte sont exposés : demandez à votre banque l’opposition et le remplacement de la carte.",
        "The number and a code of the card are exposed: ask your bank to block and replace the card.",
      ],
      [
        "Vérifiez les derniers paiements et contestez ceux que vous ne reconnaissez pas.",
        "Review recent payments and dispute any you do not recognize.",
      ],
    ],
    why: [
      "Des données de carte peuvent permettre des achats non autorisés.",
      "Card details can enable unauthorized purchases.",
    ],
    verify: [
      "Réponse de la banque obtenue, carte bloquée si nécessaire.",
      "Bank consulted, card blocked if needed.",
    ],
    limits: [
      "Une opposition tardive peut faire refuser le remboursement. En France, si la banque est injoignable : 0 892 705 705, 24 h/24 (appel payant).",
      "Blocking late can lead to a refused refund. In France, if the bank is unreachable: 0 892 705 705, 24/7 (paid call).",
    ],
  },
  // A separate action: ticking "ask" must not count as "blocked" if the
  // security code turns out to be exposed too.
  {
    id: "card",
    partial: true,
    when: 0,
    source: "card",
    jurisdiction: "ANY",
    group: bank,
    applies: (f) => f.has("card cvv") && !f.cardComplete && !f.blocked,
    title: ["Sécuriser votre carte", "Secure your card"],
    steps: (f) => [
      [
        "Numéro complet exposé ou doute : demandez à votre banque de remplacer la carte. Si seuls quelques chiffres ont fuité, ce n’est généralement pas nécessaire.",
        "Full number exposed, or in doubt: ask your bank to replace the card. If only a few digits leaked, this is usually not needed.",
      ],
      [
        "En cas de paiement inconnu, faites opposition sans attendre.",
        "If you see an unknown payment, block the card right away.",
      ],
      ...(f.country === "FR"
        ? ([
            [
              "Paiement en ligne inconnu alors que vous avez encore la carte : signalez-le aussi sur Perceval, via service-public.gouv.fr.",
              "Unknown online payment while you still have the card: also report it on Perceval, via service-public.gouv.fr.",
            ],
          ] as Pair[])
        : []),
    ],
    why: [
      "Des données de carte peuvent permettre des achats non autorisés.",
      "Card details can enable unauthorized purchases.",
    ],
    verify: [
      "Réponse de la banque obtenue, carte bloquée si nécessaire.",
      "Bank consulted, card blocked if needed.",
    ],
    limits: [
      "Une opposition tardive peut faire refuser le remboursement. En France, si la banque est injoignable : 0 892 705 705, 24 h/24 (appel payant).",
      "Blocking late can lead to a refused refund. In France, if the bank is unreachable: 0 892 705 705, 24/7 (paid call).",
    ],
  },
  {
    id: "password",
    when: 0,
    source: "passwords",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.has(secret) && !f.secured && f.purpose !== "password",
    title: ["Changer le mot de passe exposé", "Change the exposed password"],
    steps: () => [
      [
        "Ouvrez le service depuis votre favori ou son application.",
        "Open the service from your bookmark or its app.",
      ],
      [
        "Choisissez un mot de passe long, utilisé nulle part ailleurs. Si le service propose une clé d’accès (passkey), c’est encore mieux.",
        "Choose a long password you use nowhere else. If the service offers a passkey, that is even better.",
      ],
    ],
    why: [
      "Même chiffré ou haché, un mot de passe faible peut être retrouvé.",
      "Even hashed, a weak password can be recovered.",
    ],
    verify: ["Nouveau mot de passe actif.", "New password active."],
    limits: [
      "Ce changement ne ferme pas toujours les sessions déjà ouvertes.",
      "This does not always close sessions that are already open.",
    ],
  },
  {
    id: "reuse",
    when: 0,
    source: "passwords",
    jurisdiction: "ANY",
    group: login,
    // Never conditional on a box the person may not have seen.
    applies: (f) => f.has(secret) && f.purpose !== "password",
    title: [
      "Changer ce mot de passe partout où il sert",
      "Change this password everywhere you use it",
    ],
    steps: (f) => [
      [
        "Changez-le sur chaque compte où vous utilisez le même mot de passe, avec un mot de passe différent à chaque fois.",
        "Change it on every account where you use the same password, with a different one each time.",
      ],
      [
        "Commencez par votre messagerie : elle permet de réinitialiser vos autres comptes.",
        "Start with your email account: it can reset your other accounts.",
      ],
      [
        "Continuez par la banque, les impôts et les réseaux sociaux. Un gestionnaire de mots de passe facilite la suite.",
        "Continue with banking, taxes and social networks. A password manager makes the rest easier.",
      ],
      ...(f.reuse
        ? []
        : [
            [
              "Il ne servait nulle part ailleurs ? Cochez cette action : elle est faite.",
              "You used it nowhere else? Tick this action: it is done.",
            ] as Pair,
          ]),
    ],
    why: [
      "Un seul mot de passe connu peut ouvrir plusieurs comptes.",
      "One known password can open several accounts.",
    ],
    verify: [
      "Chaque compte important a son propre mot de passe.",
      "Each important account has its own password.",
    ],
    limits: [
      "Il est facile d’oublier un ancien compte.",
      "Old accounts are easy to forget.",
    ],
  },
  {
    id: "session",
    when: 0,
    source: "account",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.has(`${secret} ${access}`),
    title: ["Fermer les accès ouverts", "Close open access"],
    steps: () => [
      [
        "Dans les réglages du compte, déconnectez tous les appareils, y compris celui-ci, puis reconnectez-vous : un accès copié peut ressembler au vôtre.",
        "In the account settings, sign out of every device, this one included, then sign in again: copied access can look like your own.",
      ],
      [
        "Vérifiez l’adresse et le numéro de récupération, les règles de transfert et les applications autorisées.",
        "Check recovery email and phone, forwarding rules and authorized apps.",
      ],
    ],
    why: [
      "Un accès ouvert peut survivre au changement de mot de passe.",
      "Open access can survive a password change.",
    ],
    verify: [
      "Appareils et moyens de récupération vérifiés.",
      "Devices and recovery methods checked.",
    ],
    limits: [
      "Certains services n’affichent pas les sessions. Contactez alors leur support.",
      "Some services do not list sessions. Contact their support instead.",
    ],
  },
  {
    id: "bank",
    partial: true,
    when: 0,
    source: "iban",
    jurisdiction: "ANY",
    group: bank,
    applies: (f) => f.has("iban bank"),
    title: ["Vérifier vos opérations bancaires", "Review your bank activity"],
    steps: (f) => [
      ["US", "CA"].includes(f.country)
        ? [
            "Contrôlez les débits, les chèques et les virements dans votre espace habituel. Demandez à votre banque s’il faut changer de numéro de compte.",
            "Check debits, checks and transfers in your usual online banking. Ask your bank whether to change the account number.",
          ]
        : [
            "Contrôlez les prélèvements, les virements et la liste des créanciers autorisés dans votre espace habituel.",
            "Check debits, transfers and the list of authorized creditors in your usual online banking.",
          ],
      f.country === "US"
        ? [
            "Signalez tout de suite toute opération inconnue à votre banque, au plus tard 60 jours après l’envoi du relevé. Carte ou code perdu ou volé : sous 2 jours ouvrables, sinon votre part de la perte augmente.",
            "Report any unknown transaction to your bank right away, at the latest 60 days after the statement was sent. Card or PIN lost or stolen: within 2 business days, or your share of the loss grows.",
          ]
        : ["FR", "EU", "UK"].includes(f.country)
          ? [
              "Contestez vite toute opération inconnue auprès de votre banque. Le délai maximal est de 13 mois.",
              "Dispute any unknown transaction with your bank quickly. The limit is 13 months.",
            ]
          : [
              "Signalez toute opération inconnue à votre banque.",
              "Report any unknown transaction to your bank.",
            ],
    ],
    why: [
      "Un numéro de compte exposé peut servir à un prélèvement abusif.",
      "An exposed account number can be used for an abusive direct debit.",
    ],
    verify: ["Opérations vérifiées.", "Transactions reviewed."],
    limits: [
      "En Europe, changer de compte n’est généralement pas nécessaire sans anomalie.",
      "In Europe, changing accounts is usually unnecessary without an anomaly.",
    ],
  },
  {
    id: "scope",
    when: 0,
    source: "breach",
    jurisdiction: "ANY",
    group: incident,
    applies: (f) =>
      (f.notice || f.suspect) && (!f.purpose || f.purpose === "incident"),
    title: ["Vérifier l’alerte à la source", "Check the alert at its source"],
    steps: (f) => [
      [
        "N’utilisez aucun lien ni numéro contenu dans le message.",
        "Do not use any link or phone number from the message.",
      ],
      [
        "Tapez vous-même l’adresse du site officiel et cherchez l’annonce de l’incident.",
        "Type the official website address yourself and look for the incident notice.",
      ],
      ...(f.suspect
        ? ([
            [
              "Gardez une copie du message" + reports[f.country][0],
              "Keep a copy of the message" + reports[f.country][1],
            ],
          ] as Pair[])
        : []),
    ],
    why: [
      "Une fausse alerte peut servir à voler vos accès.",
      "A fake alert can be used to steal your credentials.",
    ],
    verify: [
      "Annonce retrouvée, ou question envoyée à l’organisme.",
      "Notice found, or question sent to the organization.",
    ],
    limits: [
      "Une absence d’annonce publique ne prouve pas que l’alerte est fausse.",
      "The absence of a public notice does not prove the alert is fake.",
    ],
  },
  {
    id: "clarify",
    when: 1,
    source: "breach",
    jurisdiction: "ANY",
    group: incident,
    applies: (f) =>
      (f.pending || f.empty) && (!f.purpose || f.purpose === "incident"),
    title: ["Lever les incertitudes", "Resolve the uncertainty"],
    steps: () => [
      [
        "Demandez à l’organisme quelles données vous concernant ont été touchées, et à quelle date.",
        "Ask the organization which of your data was affected, and when.",
      ],
      [
        "Mettez votre sélection à jour dès sa réponse.",
        "Update your selection when it replies.",
      ],
    ],
    why: [
      "Une simple possibilité ne permet pas de choisir toutes les bonnes actions.",
      "A mere possibility is not enough to pick every right action.",
    ],
    verify: [
      "Réponse reçue ou demande datée.",
      "Reply received or request dated.",
    ],
    limits: [
      "Le délai de réponse dépend de la loi applicable à l’organisme : voir les modèles de courriers.",
      "The time to reply depends on the law that applies to the organization: see the letter templates.",
    ],
    letter: "access",
  },
  {
    id: "mfa",
    when: 1,
    source: "auth",
    jurisdiction: "ANY",
    group: login,
    preventive: true,
    applies: (f) =>
      !f.mfa &&
      f.has(
        `${secret} ${access} question username email social otp passkey totp recovery`,
      ),
    title: [
      "Activer la double authentification",
      "Turn on two-factor authentication",
    ],
    steps: (f) => [
      // The affected account has its own action when its second factor leaked.
      (!f.purpose || f.purpose === "incident") && !f.has("totp recovery")
        ? [
            "Commencez par votre messagerie, puis le compte concerné.",
            "Start with your email account, then the affected account.",
          ]
        : [
            "Commencez par votre messagerie, puis vos comptes les plus importants.",
            "Start with your email account, then your most important accounts.",
          ],
      [
        "Préférez une application ou une clé d’accès au SMS lorsque c’est possible.",
        "Prefer an app or passkey over text messages where possible.",
      ],
    ],
    why: [
      "Un mot de passe volé ne suffit alors plus à se connecter.",
      "A stolen password is then no longer enough to sign in.",
    ],
    verify: [
      "Second facteur actif, codes de secours rangés hors ligne.",
      "Second factor active, backup codes stored offline.",
    ],
    limits: [
      "Un code communiqué à un escroc annule cette protection.",
      "Giving a code to a scammer defeats this protection.",
    ],
  },
  {
    id: "phone",
    partial: true,
    when: 1,
    source: "iban",
    jurisdiction: "ANY",
    group: ["Téléphone", "Phone"],
    applies: (f) =>
      f.has("phone") &&
      f.has(`${papers} birthdate ${account} card device ${secret}`),
    title: ["Surveiller votre ligne mobile", "Watch your mobile line"],
    steps: () => [
      [
        "Si le réseau disparaît sans raison, appelez votre opérateur depuis un autre téléphone.",
        "If service disappears for no reason, call your carrier from another phone.",
      ],
      [
        "Demandez si un code ou une vérification supplémentaire peut protéger tout changement de SIM.",
        "Ask whether a code or extra check can protect any SIM change.",
      ],
    ],
    why: [
      "Une SIM détournée reçoit vos codes par SMS.",
      "A hijacked SIM receives your text-message codes.",
    ],
    verify: [
      "Vous savez comment joindre votre opérateur.",
      "You know how to reach your carrier.",
    ],
    limits: [
      "Une perte de réseau a le plus souvent une cause ordinaire.",
      "Loss of service most often has an ordinary cause.",
    ],
  },
  {
    id: "bank-list",
    partial: true,
    when: 1,
    source: "breach",
    jurisdiction: "EU",
    group: bank,
    applies: (f) => f.has("iban bank"),
    title: [
      "Prévenir votre banque et limiter les prélèvements",
      "Alert your bank and restrict direct debits",
    ],
    steps: () => [
      [
        "Informez votre banque que votre IBAN a été exposé.",
        "Tell your bank that your IBAN was exposed.",
      ],
      [
        "Demandez si elle propose une liste blanche des créanciers autorisés.",
        "Ask whether it offers an allowlist of authorized creditors.",
      ],
    ],
    why: [
      "Une liste blanche bloque les créanciers que vous n’avez pas choisis.",
      "An allowlist blocks creditors you did not choose.",
    ],
    verify: [
      "Banque informée, réponse notée.",
      "Bank informed, answer recorded.",
    ],
    limits: [
      "L’option varie selon les banques. Pensez à y inscrire vos prélèvements légitimes.",
      "Availability varies by bank. Remember to add your legitimate debits.",
    ],
  },
  {
    id: "identity",
    partial: true,
    when: 1,
    source: "identity",
    jurisdiction: "ANY",
    group: identity,
    applies: (f) =>
      f.has(`${papers} payslip cv student`) ||
      (f.has("address") && f.has("birthdate")),
    title: [
      "Préparer un dossier en cas d’usurpation",
      "Prepare a file in case of identity theft",
    ],
    steps: () => [
      [
        "Conservez l’avis de fuite et vos échanges : ils datent l’exposition.",
        "Keep the breach notice and your correspondence: they date the exposure.",
      ],
      [
        "Si un crédit, un contrat ou une amende inconnus apparaissent, contestez par écrit et déposez plainte.",
        "If an unknown loan, contract or fine appears, dispute it in writing and report it to the police.",
      ],
    ],
    why: [
      "Des preuves datées facilitent la contestation.",
      "Dated evidence makes a dispute easier.",
    ],
    verify: [
      "Avis et échanges conservés en lieu sûr.",
      "Notice and correspondence stored safely.",
    ],
    limits: [
      "Une copie exposée n’impose pas toujours de refaire le document. Demandez conseil à l’autorité qui l’a délivré.",
      "An exposed copy does not always require a new document. Ask the issuing authority.",
    ],
  },
  {
    id: "freeze",
    when: 0,
    source: "freeze",
    jurisdiction: "US",
    group: identity,
    preventive: true,
    applies: credit,
    title: ["Geler votre dossier de crédit", "Freeze your credit"],
    steps: (f) => [
      [
        "Demandez un gel gratuit à Equifax, Experian et TransUnion.",
        "Request a free freeze from Equifax, Experian and TransUnion.",
      ],
      [
        "Relisez vos rapports de crédit et signalez tout usage inconnu sur IdentityTheft.gov.",
        "Review your credit reports and report any misuse at IdentityTheft.gov.",
      ],
      ...(f.has("family")
        ? ([
            [
              "Données d’un enfant : un parent peut demander le gel pour lui, et la recherche d’un dossier à son numéro.",
              "A child’s data: a parent can request the freeze for them, and a search for a file under their number.",
            ],
          ] as Pair[])
        : []),
      ...offer(f),
    ],
    why: [
      "Un gel complique l’ouverture d’un crédit à votre nom.",
      "A freeze makes it harder to open credit in your name.",
    ],
    verify: ["Trois gels confirmés.", "Three freezes confirmed."],
    limits: [
      "Il faudra lever le gel avant de demander un crédit.",
      "You must lift the freeze before applying for credit.",
    ],
  },
  {
    id: "extortion",
    when: 1,
    source: "blackmail",
    jurisdiction: "ANY",
    group: privacy,
    applies: (f) =>
      f.has(
        "health messages prescription intimate genetic recordings judicial photo history evaluation",
      ),
    title: ["Ne pas céder à un chantage", "Do not give in to extortion"],
    steps: (f) => [
      [
        "Si vous recevez une menace, ne payez pas et ne répondez pas.",
        "If you receive a threat, do not pay and do not reply.",
      ],
      f.country === "FR"
        ? [
            "Gardez les preuves, bloquez l’expéditeur et demandez de l’aide au 17Cyber ou à la police.",
            "Keep evidence, block the sender and seek help from 17Cyber or the police.",
          ]
        : [
            "Gardez les preuves, bloquez l’expéditeur et prévenez la police.",
            "Keep evidence, block the sender and tell the police.",
          ],
    ],
    why: [
      "Payer n’efface pas les données et encourage d’autres demandes.",
      "Paying does not erase the data and invites further demands.",
    ],
    verify: [
      "Vous savez qui contacter en cas de menace.",
      "You know whom to contact if threatened.",
    ],
    limits: [
      "Cette mesure est préventive : aucune menace n’est supposée.",
      "This is preventive: no threat is assumed.",
    ],
  },
  {
    id: "work",
    when: 1,
    source: "tricked",
    jurisdiction: "ANY",
    group: ["Travail", "Work"],
    applies: (f) =>
      f.has("employeeid") ||
      (f.has("workaddress") && f.has(`${secret} ${access} username email`)) ||
      (f.has("employer jobtitle") && f.has(`${secret} ${access} username`)),
    title: ["Prévenir votre employeur", "Tell your employer"],
    steps: () => [
      [
        "Signalez la fuite au service informatique ou sécurité si un accès ou une adresse professionnelle est concerné.",
        "Report the breach to IT or security if a work account or address is affected.",
      ],
    ],
    why: [
      "Vos données peuvent servir à viser vos collègues.",
      "Your data can be used to target colleagues.",
    ],
    verify: ["Signalement fait.", "Report made."],
    limits: [
      "Inutile si seul le nom de l’employeur est connu.",
      "Unnecessary if only the employer’s name is known.",
    ],
  },
  {
    id: "records",
    partial: true,
    when: 2,
    source: "breach",
    jurisdiction: "ANY",
    group: health,
    applies: (f) =>
      f.has(
        "health prescription insurance mutual genetic disability appointments",
      ),
    title: [
      "Demander quels documents de santé sont touchés",
      "Ask which health records are affected",
    ],
    steps: () => [
      [
        "Contactez le professionnel ou l’assureur par un canal habituel.",
        "Contact the provider or insurer through a known channel.",
      ],
      [
        "Demandez la liste et la période des documents concernés.",
        "Ask for the list and period of the affected documents.",
      ],
    ],
    why: [
      "Le contenu exact détermine la gravité.",
      "The exact content determines the severity.",
    ],
    verify: ["Demande envoyée et datée.", "Request sent and dated."],
    limits: [
      "Évitez de renvoyer des documents médicaux par e-mail.",
      "Avoid sending medical documents back by email.",
    ],
    letter: "access",
  },
  {
    id: "privacy",
    partial: true,
    when: 2,
    source: "breach",
    jurisdiction: "ANY",
    group: privacy,
    applies: (f) =>
      f.has(
        "health messages prescription history location family genetic disability recordings photo intimate judicial evaluation grades calls",
      ),
    title: ["Faire retirer ce qui est public", "Have public copies removed"],
    steps: (f) => [
      [
        "Demandez à l’organisme si vos données ont été publiées.",
        "Ask the organization whether your data was published.",
      ],
      [
        "Si vous trouvez une page, demandez son retrait au site et son déréférencement au moteur de recherche.",
        "If you find a page, ask the site to remove it and the search engine to delist it.",
      ],
      ...(f.has("family")
        ? ([
            [
              "Données d’un enfant : demandez aussi ce qui le concerne. En principe, ses parents font les demandes en son nom.",
              "A child’s data: also ask what was taken about the child. As a rule, parents make requests on the child’s behalf.",
            ],
          ] as Pair[])
        : []),
    ],
    why: [
      "Un retrait rapide limite la diffusion.",
      "Quick removal limits further spread.",
    ],
    verify: [
      "Réponse de l’organisme ou demande de retrait envoyée.",
      "Reply received or removal request sent.",
    ],
    limits: [
      "Un retrait n’efface pas les copies déjà téléchargées. Ne cherchez pas vos données sur des forums criminels.",
      "Removal does not erase copies already downloaded. Do not look for your data on criminal forums.",
    ],
    letter: "erasure",
  },
  {
    id: "follow",
    partial: true,
    when: 2,
    source: "breach",
    jurisdiction: "ANY",
    group: incident,
    applies: (f) => !f.purpose || f.purpose === "incident",
    title: ["Relire les nouvelles de l’organisme", "Read the latest updates"],
    steps: () => [
      [
        "Consultez les mises à jour sur le site officiel et corrigez votre sélection si le périmètre change.",
        "Check for updates on the official site and adjust your selection if the scope changes.",
      ],
    ],
    why: [
      "Le premier bilan est souvent incomplet.",
      "The first assessment is often incomplete.",
    ],
    verify: [
      "Dernière information prise en compte.",
      "Latest update included.",
    ],
    limits: [
      "Tous les organismes ne publient pas de suivi.",
      "Not every organization publishes updates.",
    ],
  },
  {
    id: "statement",
    when: 3,
    source: "debit",
    jurisdiction: "ANY",
    group: bank,
    applies: (f) =>
      f.has(`${account} card cvv expiry pin balance transactions`),
    title: ["Contrôler le relevé suivant", "Check your next statement"],
    steps: () => [
      [
        "Comparez chaque prélèvement à un contrat que vous connaissez.",
        "Match each debit to a contract you know.",
      ],
      [
        "Contestez par écrit toute opération non autorisée.",
        "Dispute any unauthorized transaction in writing.",
      ],
    ],
    why: [
      "Une fraude peut survenir plusieurs semaines après.",
      "Fraud can occur weeks later.",
    ],
    verify: ["Relevé vérifié.", "Statement reviewed."],
    limits: [
      "En France, un prélèvement non autorisé se conteste par écrit sous 13 mois, ou 70 jours si la banque qui l’a reçu est hors de l’Espace économique européen. Les paiements par carte suivent les mêmes délais. Un prélèvement que vous aviez autorisé se conteste sous 8 semaines. N’attendez pas.",
      "Deadlines vary. In France, an unauthorized direct debit can be disputed in writing for 13 months, or 70 days if the bank that received it is outside the European Economic Area. Card payments follow the same deadlines. A direct debit you had authorized can be disputed for 8 weeks. Do not wait.",
    ],
    letter: "bank",
  },
  {
    id: "reimbursements",
    when: 3,
    // The page asks to watch one's accounts and health messages, not this step.
    practice: true,
    source: "health",
    jurisdiction: "FR",
    group: health,
    applies: (f) => f.has("ssn insurance mutual"),
    title: ["Relire vos remboursements", "Review your reimbursements"],
    steps: () => [
      [
        "Consultez vos remboursements dans votre compte Ameli et votre espace mutuelle.",
        "Review reimbursements in your health insurance accounts.",
      ],
      [
        "Signalez tout soin que vous n’avez pas reçu.",
        "Report any care you did not receive.",
      ],
    ],
    why: [
      "Un soin inconnu peut révéler un usage frauduleux.",
      "Unknown care can reveal misuse.",
    ],
    verify: ["Relevés contrôlés.", "Statements checked."],
    limits: [
      "Certains soins apparaissent avec retard ou sous un autre nom.",
      "Some care appears late or under another name.",
    ],
  },
  {
    id: "ficoba",
    partial: true,
    when: 3,
    source: "ficoba",
    jurisdiction: "FR",
    group: identity,
    applies: (f) =>
      ((f.fraud || f.phished) && f.has(`${papers} ${account}`)) ||
      f.has("passport idcard licence"),
    title: [
      "Vérifier les comptes ouverts à votre nom",
      "Check accounts opened in your name",
    ],
    steps: () => [
      [
        "Depuis votre espace impots.gouv.fr, demandez la liste des comptes à votre nom (fichier FICOBA).",
        "From your impots.gouv.fr account, request the list of accounts in your name (FICOBA file).",
      ],
      [
        "Contestez auprès de la banque tout compte inconnu.",
        "Dispute any unknown account with the bank concerned.",
      ],
    ],
    why: [
      "Un compte ouvert à votre insu peut servir à d’autres fraudes.",
      "An account opened without your knowledge can serve other frauds.",
    ],
    verify: ["Liste reçue et vérifiée.", "List received and checked."],
    limits: [
      "Utile dès que vous suspectez une usurpation. Seuls les comptes ouverts en France y figurent.",
      "Useful as soon as you suspect identity theft. It only lists accounts opened in France.",
    ],
  },
  {
    id: "watch90",
    partial: true,
    when: 4,
    source: "identity",
    jurisdiction: "ANY",
    group: identity,
    applies: (f) => f.has(papers),
    title: ["Faire un nouveau point", "Take stock again"],
    steps: () => [
      [
        "Relisez votre courrier : crédit, abonnement, amende ou relance que vous ne reconnaissez pas.",
        "Go through your mail: any loan, subscription, fine or reminder you do not recognize.",
      ],
    ],
    why: [
      "Un document exposé reste utilisable longtemps.",
      "An exposed document stays usable for a long time.",
    ],
    verify: [
      "Aucun courrier inconnu, ou contestation faite.",
      "No unknown mail, or dispute filed.",
    ],
    limits: [
      "L’absence d’anomalie ne garantit pas l’absence de fraude.",
      "Finding nothing does not guarantee that no fraud occurred.",
    ],
  },
  {
    id: "pin",
    when: 0,
    source: "pin",
    jurisdiction: "ANY",
    group: bank,
    applies: (f) => f.has("pin"),
    title: ["Changer le code PIN exposé", "Change the exposed PIN"],
    steps: (f) => [
      f.blocked
        ? [
            "Carte déjà bloquée : ne reprenez pas le même code sur la nouvelle.",
            "Card already blocked: do not reuse the same PIN on the new one.",
          ]
        : [
            "Code de carte : demandez à votre banque un nouveau code, ou une nouvelle carte.",
            "Card PIN: ask your bank for a new PIN, or a new card.",
          ],
      [
        "Code de téléphone ou de SIM : changez-le dans les réglages de l’appareil.",
        "Phone or SIM PIN: change it in the device settings.",
      ],
    ],
    why: [
      "Un code PIN ne sert qu’avec la carte ou l’appareil, mais il ne change pas tout seul.",
      "A PIN is only useful with the card or device, but it does not change on its own.",
    ],
    verify: ["Nouveau code actif.", "New PIN active."],
    limits: [
      "Selon la banque, changer de code peut imposer de changer de carte.",
      "Some banks must replace the card to change the PIN.",
    ],
  },
  {
    id: "totp",
    when: 0,
    source: "secrets",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.has("totp"),
    title: [
      "Refaire votre double authentification",
      "Set up two-factor authentication again",
    ],
    steps: () => [
      [
        "Vérifiez d’abord que vous avez un autre moyen de connexion. Dans les réglages du compte, supprimez l’application d’authentification, puis ajoutez-la de nouveau : un nouveau secret est créé.",
        "First check that you have another way to sign in. In the account settings, remove the authenticator app, then add it again: this creates a new secret.",
      ],
      [
        "Supprimez l’ancienne entrée de votre application, puis testez une connexion.",
        "Delete the old entry from your app, then test a sign-in.",
      ],
    ],
    why: [
      "Ce secret fabrique vos codes. Il reste valable tant que vous ne le remplacez pas, même après un changement de mot de passe.",
      "This secret generates your codes. It stays valid until you replace it, even after a password change.",
    ],
    verify: [
      "Nouveau QR code scanné et connexion réussie.",
      "New QR code scanned and sign-in tested.",
    ],
    limits: [
      "Gardez un autre moyen de connexion avant de supprimer l’ancien.",
      "Keep another way to sign in before removing the old one.",
    ],
  },
  {
    id: "recovery",
    when: 0,
    source: "secrets",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.has("recovery"),
    title: [
      "Créer de nouveaux codes de récupération",
      "Create new recovery codes",
    ],
    steps: () => [
      [
        "Générez une nouvelle série dans les réglages de sécurité du compte.",
        "Generate a new set in the account’s security settings.",
      ],
      [
        "Vérifiez que le service annule les anciens, puis rangez les nouveaux hors ligne.",
        "Check that the service cancels the old ones, then store the new ones offline.",
      ],
    ],
    why: [
      "Un code de récupération contourne la double authentification.",
      "A recovery code bypasses two-factor authentication.",
    ],
    verify: ["Nouvelle série rangée.", "New set stored."],
    limits: [
      "Si le service n’annonce pas l’annulation des anciens codes, contactez son support.",
      "If the service does not say the old codes are cancelled, contact its support.",
    ],
  },
  {
    id: "passkey",
    when: 0,
    source: "secrets",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.has("passkey"),
    title: ["Remplacer la passkey concernée", "Replace the affected passkey"],
    steps: () => [
      [
        "Demandez au service ce qui a été pris : la partie publique d’une passkey ne permet pas de se connecter.",
        "Ask the service what was taken: the public part of a passkey cannot be used to sign in.",
      ],
      [
        "En cas de doute, ou si votre gestionnaire de clés est touché, supprimez la passkey du compte et créez-en une autre.",
        "If in doubt, or if your passkey manager was affected, remove the passkey from the account and create another.",
      ],
    ],
    why: [
      "Le site ne garde que la partie publique. Le danger vient d’une fuite de l’appareil ou du gestionnaire qui garde la partie privée.",
      "The website only keeps the public part. The danger is a leak from the device or manager that holds the private part.",
    ],
    verify: [
      "Réponse du service obtenue, ou passkey remplacée.",
      "Answer received, or passkey replaced.",
    ],
    limits: [
      "Gardez un second moyen de connexion pendant le remplacement.",
      "Keep a second way to sign in while you replace it.",
    ],
  },
  {
    id: "keys",
    when: 0,
    source: "keys",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.has("apikey privatekey"),
    title: ["Révoquer les clés exposées", "Revoke the exposed keys"],
    steps: () => [
      [
        "Révoquez chaque clé dans le service qui l’a émise, puis créez-en une nouvelle avec le minimum de droits.",
        "Revoke each key in the service that issued it, then create a new one with the fewest permissions.",
      ],
      [
        "Clé SSH ou de signature : retirez-la de tous les serveurs et prévenez ceux qui lui font confiance.",
        "SSH or signing key: remove it from every server and tell those who trust it.",
      ],
      [
        "Relisez les journaux d’usage et la facturation depuis la date de la fuite.",
        "Review usage logs and billing since the date of the breach.",
      ],
    ],
    why: [
      "Une clé donne un accès direct, sans mot de passe ni double authentification.",
      "A key gives direct access, without a password or second factor.",
    ],
    verify: [
      "Ancienne clé refusée, nouvelle clé en place.",
      "Old key rejected, new key in place.",
    ],
    limits: [
      "Changer le mot de passe du compte ne révoque pas ses clés.",
      "Changing the account password does not revoke its keys.",
    ],
  },
  {
    id: "apps",
    when: 0,
    source: "account",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.has("token refresh"),
    title: ["Retirer les accès d’applications", "Remove app access"],
    steps: () => [
      [
        "Dans les réglages du compte, ouvrez les applications connectées et retirez celles qui sont touchées ou inutiles.",
        "In the account settings, open connected apps and remove those affected or unused.",
      ],
      [
        "Reconnectez ensuite celles dont vous avez besoin : un nouveau jeton est créé.",
        "Then reconnect the ones you need: this creates a new token.",
      ],
    ],
    why: [
      "Un jeton de rafraîchissement peut rouvrir un accès longtemps, sans mot de passe.",
      "A refresh token can keep reopening access for a long time, without a password.",
    ],
    verify: [
      "Liste des applications connectées vérifiée.",
      "Connected apps reviewed.",
    ],
    limits: [
      "Un jeton d’accès simple expire souvent en quelques heures, un jeton de rafraîchissement non.",
      "A plain access token often expires within hours; a refresh token does not.",
    ],
  },
  {
    id: "wallet",
    when: 0,
    source: "wallet",
    jurisdiction: "ANY",
    group: bank,
    applies: (f) => f.has("wallet"),
    title: ["Protéger votre portefeuille crypto", "Protect your crypto wallet"],
    steps: (f) => [
      f.suspect
        ? [
            "Ne déplacez rien tant que vous n’avez pas vérifié l’alerte vous-même. Faire transférer vos fonds est justement le but de beaucoup de fausses alertes.",
            "Move nothing until you have checked the alert yourself. Getting you to transfer your funds is exactly what many fake alerts are after.",
          ]
        : [
            "Phrase secrète ou clé exposée : créez vous-même un nouveau portefeuille et transférez-y vos fonds, sans attendre.",
            "Seed phrase or key exposed: create a new wallet yourself and move your funds there, right away.",
          ],
      [
        "Adresse seule exposée : aucun transfert n’est nécessaire, mais attendez-vous à des messages frauduleux.",
        "Only the address exposed: no transfer is needed, but expect fraudulent messages.",
      ],
      [
        "N’utilisez jamais un portefeuille, une adresse, un lien ou une phrase secrète que quelqu’un vous envoie.",
        "Never use a wallet, address, link or seed phrase that someone sends you.",
      ],
    ],
    why: [
      "Quiconque connaît la phrase secrète contrôle les fonds. Elle ne peut pas être changée.",
      "Whoever knows the seed phrase controls the funds. It cannot be changed.",
    ],
    verify: [
      "Vous savez ce qui a été exposé, fonds déplacés si besoin.",
      "You know what was exposed, funds moved if needed.",
    ],
    limits: [
      "Aucun service sérieux ne vous demandera cette phrase, même pour vous aider.",
      "No legitimate service will ask for this phrase, even to help you.",
    ],
  },
  {
    id: "question",
    when: 1,
    // The page covers exposed accounts, not secret answers.
    practice: true,
    source: "passwords",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.has("question"),
    title: ["Changer vos réponses secrètes", "Change your security answers"],
    steps: () => [
      [
        "Remplacez-les partout où elles servent, par des réponses inventées et différentes.",
        "Replace them wherever you use them, with made-up and different answers.",
      ],
      [
        "Notez-les dans un gestionnaire de mots de passe.",
        "Store them in a password manager.",
      ],
    ],
    why: [
      "La même réponse protège souvent plusieurs comptes.",
      "The same answer often protects several accounts.",
    ],
    verify: ["Réponses remplacées.", "Answers replaced."],
    limits: [
      "Certains services ne permettent pas de les supprimer.",
      "Some services do not let you remove them.",
    ],
  },
  {
    id: "code",
    when: 0,
    source: "code",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.has("otp"),
    title: ["Vérifier les connexions récentes", "Check recent sign-ins"],
    steps: (f) =>
      f.age === "months" || f.age === "old"
        ? [
            [
              "Ce code a expiré depuis longtemps : il n’y a rien à remplacer.",
              "This code expired long ago: there is nothing to replace.",
            ],
            [
              "Relisez l’historique de connexion du compte autour de la date de l’incident.",
              "Review the account’s sign-in history around the date of the incident.",
            ],
          ]
        : [
            [
              "Un code à usage unique expire en quelques minutes. Regardez s’il a servi : ouvrez l’historique de connexion du compte.",
              "A one-time code expires within minutes. See whether it was used: open the account’s sign-in history.",
            ],
            [
              "Connexion inconnue : changez le mot de passe et déconnectez les autres appareils.",
              "Unknown sign-in: change the password and sign out other devices.",
            ],
          ],
    why: [
      "Le code seul ne sert plus après expiration. Ce qui compte est l’accès obtenu avant.",
      "The code is useless once expired. What matters is any access gained before then.",
    ],
    verify: [
      "Aucune connexion inconnue, ou accès repris.",
      "No unknown sign-in, or access recovered.",
    ],
    limits: [
      "Tous les services n’affichent pas l’historique de connexion.",
      "Not every service shows its sign-in history.",
    ],
  },
  {
    id: "circulating",
    when: 0,
    source: "passwords",
    jurisdiction: "ANY",
    group: login,
    preventive: true,
    applies: (f) => f.purpose === "password",
    title: [
      "Remplacer ce mot de passe partout",
      "Replace this password everywhere",
    ],
    steps: () => [
      [
        "Commencez par votre messagerie, puis la banque et les services publics.",
        "Start with your email account, then banking and public services.",
      ],
      [
        "Donnez à chaque compte un mot de passe différent. Un gestionnaire de mots de passe les retient pour vous.",
        "Give each account a different password. A password manager remembers them for you.",
      ],
    ],
    why: [
      "Des robots essaient les mots de passe connus. Rien n’indique pour autant qu’un de vos comptes a été ouvert.",
      "Bots try known passwords. That does not mean any of your accounts was opened.",
    ],
    verify: [
      "Ce mot de passe ne sert plus nulle part.",
      "This password is no longer used anywhere.",
    ],
    limits: [
      "La liste ne dit ni de quel site vient le mot de passe, ni à qui il appartenait.",
      "The list tells neither which site the password came from, nor whose it was.",
    ],
  },
  {
    id: "unique",
    when: 2,
    source: "auth",
    jurisdiction: "ANY",
    group: login,
    preventive: true,
    applies: (f) => f.purpose === "prevention",
    title: ["Un mot de passe différent par compte", "One password per account"],
    steps: () => [
      [
        "Commencez par la messagerie, la banque et les impôts.",
        "Start with email, banking and taxes.",
      ],
      [
        "Un gestionnaire de mots de passe les crée et les retient pour vous.",
        "A password manager creates and remembers them for you.",
      ],
    ],
    why: [
      "Une fuite sur un site n’ouvre alors aucun autre compte.",
      "A breach on one site then opens no other account.",
    ],
    verify: [
      "Vos comptes importants ont chacun leur mot de passe.",
      "Each important account has its own password.",
    ],
    limits: [
      "Protégez bien le mot de passe principal du gestionnaire.",
      "Protect the manager’s main password well.",
    ],
  },
  {
    id: "alerts",
    practice: true,
    when: 2,
    source: "breach",
    jurisdiction: "ANY",
    group: bank,
    preventive: true,
    applies: (f) =>
      f.purpose === "prevention" && f.has(`${account} card cvv expiry pin`),
    title: ["Activer les alertes de votre banque", "Turn on bank alerts"],
    steps: () => [
      [
        "Dans l’application de la banque, activez une notification pour chaque paiement et prélèvement.",
        "In your bank’s app, turn on a notification for each payment and debit.",
      ],
      [
        "Pour les achats en ligne, utilisez une carte virtuelle si votre banque en propose.",
        "For online shopping, use a virtual card if your bank offers one.",
      ],
    ],
    why: [
      "Une opération inconnue se conteste plus facilement quand elle est vue tôt.",
      "An unknown transaction is easier to dispute when spotted early.",
    ],
    verify: ["Alertes actives.", "Alerts on."],
    limits: ["Les options varient selon les banques.", "Options vary by bank."],
  },
  {
    id: "watermark",
    when: 2,
    source: "watermark",
    jurisdiction: "ANY",
    group: identity,
    preventive: true,
    applies: (f) =>
      f.purpose === "prevention" &&
      f.has(
        "passport idcard licence residence identity proof payslip tax birthcert",
      ),
    title: [
      "Marquer vos copies de documents",
      "Watermark copies of your documents",
    ],
    steps: () => [
      [
        "Avant d’envoyer une copie, écrivez dessus le destinataire, l’usage et la date. En France, Filigrane Facile le fait gratuitement.",
        "Before sending a copy, write the recipient, purpose and date across it.",
      ],
      [
        "Ne gardez pas ces copies dans votre messagerie.",
        "Do not keep such copies in your mailbox.",
      ],
    ],
    why: [
      "Une copie marquée est plus difficile à réutiliser.",
      "A marked copy is harder to reuse.",
    ],
    verify: [
      "Vos prochaines copies sont marquées.",
      "Your next copies are marked.",
    ],
    limits: [
      "Cela ne protège pas les copies déjà envoyées.",
      "This does not protect copies already sent.",
    ],
  },
  {
    id: "less",
    when: 3,
    source: "breach",
    jurisdiction: "ANY",
    group: privacy,
    preventive: true,
    applies: (f) => f.purpose === "prevention",
    title: ["Laisser moins de données en ligne", "Leave less data online"],
    steps: () => [
      [
        "Supprimez les comptes que vous n’utilisez plus et les cartes enregistrées sur les sites marchands.",
        "Delete accounts you no longer use and cards saved on shopping sites.",
      ],
      [
        "Ne remplissez que les champs obligatoires.",
        "Only fill in mandatory fields.",
      ],
    ],
    why: [
      "Une donnée absente ne peut pas fuiter.",
      "Data that is not there cannot leak.",
    ],
    verify: ["Anciens comptes supprimés.", "Old accounts deleted."],
    limits: [
      "Un organisme peut devoir garder certaines données par obligation légale.",
      "An organization may have to keep some data by law.",
    ],
  },
  {
    id: "report-uk",
    when: 1,
    source: "uk",
    jurisdiction: "UK",
    group: incident,
    applies: (f) => f.fraud || f.phished || f.suspect,
    title: ["Signaler au Royaume-Uni", "Report it in the UK"],
    steps: () => [
      [
        "Transférez l’e-mail suspect à report@phishing.gov.uk et le SMS suspect au 7726.",
        "Forward a suspicious email to report@phishing.gov.uk and a suspicious text to 7726.",
      ],
      [
        "Argent perdu : prévenez la banque, puis Report Fraud. En Écosse, appelez la police au 101.",
        "Money lost: tell your bank, then Report Fraud. In Scotland, call the police on 101.",
      ],
    ],
    why: [
      "Un signalement aide à couper les adresses et numéros des escrocs.",
      "Reports help take down scammers’ addresses and numbers.",
    ],
    verify: ["Signalement envoyé.", "Report sent."],
    limits: [
      "Un signalement ne garantit pas une enquête individuelle.",
      "A report does not guarantee an individual investigation.",
    ],
  },
  {
    id: "report-us",
    when: 1,
    source: "freeze",
    jurisdiction: "US",
    group: incident,
    applies: (f) => f.fraud || f.phished,
    title: ["Signaler aux États-Unis", "Report it in the United States"],
    steps: () => [
      [
        "Quelqu’un utilise vos données : signalez-le sur IdentityTheft.gov, qui vous donne un plan et un justificatif.",
        "Someone is using your information: report it at IdentityTheft.gov, which gives you a plan and a report.",
      ],
      [
        "Argent perdu ou message frauduleux : prévenez la banque, puis signalez-le sur reportfraud.ftc.gov.",
        "Money lost or scam message: tell your bank, then report it at reportfraud.ftc.gov.",
      ],
    ],
    why: [
      "Le justificatif aide à contester des dettes ou des comptes ouverts à votre nom.",
      "The report helps you dispute debts or accounts opened in your name.",
    ],
    verify: ["Signalement envoyé.", "Report sent."],
    limits: [
      "Un signalement ne garantit pas une enquête individuelle.",
      "A report does not guarantee an individual investigation.",
    ],
  },
  {
    id: "alert-ca",
    // The cited page is about identity theft but names no credit agency.
    practice: true,
    when: 1,
    source: "canada",
    jurisdiction: "CA",
    group: identity,
    applies: credit,
    title: ["Demander une alerte de fraude", "Ask for a fraud alert"],
    steps: (f) => [
      [
        "Prévenez votre banque. Contactez Equifax Canada et TransUnion Canada : demandez votre dossier de crédit et une alerte de fraude.",
        "Tell your bank. Contact Equifax Canada and TransUnion Canada: ask for your credit report and a fraud alert.",
      ],
      [
        "Usage inconnu : prévenez le créancier, la police et le Centre antifraude du Canada.",
        "Unknown activity: tell the creditor, the police and the Canadian Anti-Fraud Centre.",
      ],
      ...offer(f),
    ],
    why: [
      "Les prêteurs sont invités à vérifier votre identité avant d’ouvrir un crédit.",
      "Lenders are asked to confirm your identity before opening credit.",
    ],
    verify: ["Deux alertes demandées.", "Both alerts requested."],
    limits: [
      "Des frais peuvent s’appliquer. Les règles varient selon la province.",
      "A fee may apply. Rules vary by province.",
    ],
  },
  {
    id: "credit-uk",
    when: 1,
    source: "ukcredit",
    jurisdiction: "UK",
    group: identity,
    applies: credit,
    title: ["Vérifier votre dossier de crédit", "Check your credit file"],
    steps: (f) => [
      [
        "Demandez votre rapport gratuit à Experian, Equifax et TransUnion.",
        "Get your free report from Experian, Equifax and TransUnion.",
      ],
      [
        "Demande de crédit inconnue : prévenez l’agence, qui alerte le prêteur, puis signalez-la.",
        "Application you do not recognize: tell the agency, which alerts the lender, then report it.",
      ],
      ...offer(f),
    ],
    why: [
      "Une demande de crédit à votre nom y apparaît.",
      "An application made in your name shows up there.",
    ],
    verify: ["Trois rapports relus.", "Three reports read."],
    limits: [
      "Pièce d’identité volée : l’enregistrement de protection de Cifas, payant pour deux ans, demande aux prêteurs un contrôle renforcé. Il ne garantit pas l’absence de fraude.",
      "Identity document stolen: Cifas Protective Registration, paid for two years, asks lenders for extra checks. It does not guarantee that no fraud occurs.",
    ],
  },
  {
    id: "credit-ch",
    partial: true,
    when: 2,
    source: "swisscredit",
    jurisdiction: "CH",
    group: identity,
    applies: credit,
    title: [
      "Vérifier les poursuites et crédits à votre nom",
      "Check for debts and credit in your name",
    ],
    steps: () => [
      [
        "Demandez un extrait à l’office des poursuites de votre domicile.",
        "Request an extract from the debt enforcement office where you live.",
      ],
      [
        "Demandez aux sociétés de renseignement de crédit, à la ZEK et à l’IKO les données qu’elles ont sur vous.",
        "Ask credit information companies, ZEK and IKO which data they hold about you.",
      ],
    ],
    why: [
      "Une dette contractée à votre nom peut y apparaître.",
      "A debt taken out in your name can appear there.",
    ],
    verify: ["Extrait relu.", "Extract read."],
    limits: [
      "L’extrait est payant et ne couvre qu’un seul office.",
      "The extract has a fee and covers one office only.",
    ],
  },
  {
    id: "credit-eu",
    when: 2,
    source: "eucredit",
    jurisdiction: "EU",
    group: identity,
    // France keeps no general credit file open to everyone; see "ficoba".
    applies: (f) => f.country === "EU" && credit(f),
    title: [
      "Vérifier les crédits ouverts à votre nom",
      "Check for credit in your name",
    ],
    steps: () => [
      [
        "Cherchez le registre des crédits de votre pays : il dépend de la banque centrale ou d’une société privée.",
        "Find your country’s credit register: it is run by the central bank or by a private company.",
      ],
      [
        "Demandez votre dossier et contestez par écrit tout crédit inconnu.",
        "Request your file and dispute any unknown credit in writing.",
      ],
    ],
    why: [
      "Un crédit ouvert à votre nom peut y apparaître.",
      "Credit opened in your name can appear there.",
    ],
    verify: ["Dossier reçu et relu.", "File received and read."],
    limits: [
      "Chaque pays a ses règles. La source citée décrit le cas de l’Irlande.",
      "Each country has its own rules. The source cited describes Ireland.",
    ],
  },
  {
    id: "report-ch",
    partial: true,
    when: 1,
    source: "swiss",
    jurisdiction: "CH",
    group: incident,
    applies: (f) => f.fraud || f.phished || f.suspect,
    title: ["Signaler en Suisse", "Report it in Switzerland"],
    steps: () => [
      [
        "Bloquez le compte piraté, puis annoncez l’incident à l’Office fédéral de la cybersécurité.",
        "Block the hacked account, then report the incident to the National Cyber Security Centre.",
      ],
      [
        "Compte piraté ou argent perdu : déposez une plainte pénale à la police.",
        "Hacked account or money lost: file a criminal complaint with the police.",
      ],
    ],
    why: [
      "L’office suit les tendances et informe, la police enquête.",
      "The centre tracks trends and informs, the police investigate.",
    ],
    verify: ["Annonce ou plainte faite.", "Report or complaint made."],
    limits: [
      "L’annonce à l’office est volontaire et ne remplace pas une plainte.",
      "Reporting to the centre is voluntary and does not replace a police complaint.",
    ],
  },
  {
    id: "ippin",
    when: 1,
    // irs.gov itself could not be opened: see docs/SOURCE_VALIDATION.md.
    source: "usid",
    practice: true,
    jurisdiction: "US",
    group: identity,
    applies: (f) => f.has("ssn tax"),
    title: ["Protéger votre déclaration d’impôts", "Protect your tax return"],
    steps: () => [
      [
        "Tapez vous-même irs.gov et demandez un « Identity Protection PIN ». Sans ce code, personne ne peut déclarer en ligne avec votre numéro.",
        "Type irs.gov yourself and request an Identity Protection PIN. Without it, nobody can e-file with your number.",
      ],
    ],
    why: [
      "Un numéro de Sécurité sociale volé sert aussi à demander un remboursement d’impôt.",
      "A stolen Social Security number is also used to claim a tax refund.",
    ],
    verify: ["Code reçu et rangé.", "PIN received and stored."],
    limits: [
      "Le code change chaque année. Pour un enfant, un parent utilise une autre procédure.",
      "The PIN changes every year. For a child, a parent uses another procedure.",
    ],
  },
  {
    id: "claims-us",
    when: 1,
    source: "usid",
    practice: true,
    jurisdiction: "US",
    group: health,
    applies: (f) => f.has("insurance mutual health prescription"),
    title: [
      "Relire vos relevés de soins",
      "Review your health plan statements",
    ],
    steps: () => [
      [
        "Lisez chaque « Explanation of Benefits » et cherchez un soin que vous n’avez pas reçu.",
        "Read every Explanation of Benefits and look for care you did not receive.",
      ],
      [
        "Appelez votre assurance au numéro de votre carte : signalez la fuite, demandez la liste des soins payés et si le numéro peut changer.",
        "Call your plan on the number on your card: report the breach, ask for the list of claims paid and whether your member number can change.",
      ],
      [
        "Soin inconnu : contestez-le auprès de l’assurance et signalez-le sur IdentityTheft.gov.",
        "Unknown claim: dispute it with the plan and report it at IdentityTheft.gov.",
      ],
    ],
    why: [
      "Un numéro d’assuré ou des données de santé peuvent servir à se faire soigner à votre nom.",
      "A member number or health data can be used to get care in your name.",
    ],
    verify: ["Relevés relus.", "Statements read."],
    limits: [
      "Un soin peut apparaître tard ou sous le nom d’un laboratoire.",
      "Care may appear late or under a laboratory’s name.",
    ],
  },
  {
    id: "impots",
    when: 1,
    source: "passwords",
    practice: true,
    jurisdiction: "FR",
    group: identity,
    applies: (f) => f.has("tax income"),
    title: ["Vérifier votre compte des impôts", "Check your tax account"],
    steps: () => [
      [
        "Tapez vous-même impots.gouv.fr. Vérifiez votre téléphone, votre e-mail et le compte bancaire enregistré pour les remboursements.",
        "Type impots.gouv.fr yourself. Check your phone number, email and the bank account saved for refunds.",
      ],
      [
        "Choisissez un mot de passe qui ne sert nulle part ailleurs, là et sur votre messagerie.",
        "Choose a password used nowhere else, there and on your email account.",
      ],
    ],
    why: [
      "Un compte bancaire modifié détournerait votre remboursement.",
      "A changed bank account would divert your refund.",
    ],
    verify: ["Coordonnées relues.", "Details checked."],
    limits: [
      "Un avis d’imposition ne permet pas à lui seul d’ouvrir votre compte.",
      "A tax notice alone does not open your account.",
    ],
  },
  {
    id: "relatives",
    when: 1,
    source: "breach",
    practice: true,
    jurisdiction: "ANY",
    group: ["Contacts", "Contacts"],
    applies: (f) => f.has("contacts emergency"),
    title: ["Prévenir vos proches cités", "Warn the people listed"],
    steps: (f) => [
      [
        "Dites-leur que leur nom ou leur numéro a pu fuiter, et de vous rappeler avant de répondre à un message urgent à votre sujet.",
        "Tell them their name or number may have leaked, and to call you back before answering an urgent message about you.",
      ],
      ...(f.has("family")
        ? ([
            [
              "Liste d’une école ou d’une crèche : demandez comment sera vérifiée l’identité de la personne qui vient chercher l’enfant.",
              "School or nursery list: ask how the identity of the person collecting the child will be checked.",
            ],
          ] as Pair[])
        : []),
    ],
    why: [
      "Un escroc peut se faire passer pour vous auprès d’eux.",
      "A scammer can pose as you with them.",
    ],
    verify: ["Proches prévenus.", "People warned."],
    limits: [
      "Ces personnes n’ont pas forcément reçu d’avis.",
      "These people may not have received a notice.",
    ],
  },
  {
    id: "plate",
    when: 2,
    source: "plate",
    jurisdiction: "FR",
    group: identity,
    applies: (f) => f.has("vehicle") && f.fraud,
    title: [
      "Contester une amende qui n’est pas la vôtre",
      "Dispute a fine that is not yours",
    ],
    steps: () => [
      [
        "Déposez plainte pour usurpation de plaque et gardez le récépissé. Radar automatique : demandez la photo et joignez-la à la plainte.",
        "Report number plate cloning to the police and keep the receipt. Speed or red-light camera: request the photo and attach it to the report.",
      ],
      [
        "Contestez l’amende avec ce récépissé, sans la payer, dans les 45 jours suivant la réception de l’avis (30 jours si elle est majorée). Demandez ensuite un nouveau numéro sur le site de l’ANTS.",
        "Dispute the fine with that receipt, without paying it, within 45 days of receiving the notice (30 days if it was increased). Then request a new number on the ANTS website.",
      ],
    ],
    why: [
      "Payer revient à reconnaître l’infraction.",
      "Paying means admitting the offence.",
    ],
    verify: ["Plainte et contestation envoyées.", "Report and dispute sent."],
    limits: [
      "Utile seulement si une amende inconnue arrive.",
      "Only useful if an unknown fine arrives.",
    ],
  },
  {
    id: "phishing",
    partial: true,
    preventive: true,
    when: 5,
    source: "breach",
    jurisdiction: "ANY",
    group: ["Contacts", "Contacts"],
    applies: () => true,
    // The most common use of leaked details: not a matter for "later".
    now: (f) => !f.empty && (!f.purpose || f.purpose === "incident"),
    title: [
      "Se méfier des appels et messages qui citent vos données",
      "Distrust calls and messages that quote your data",
    ],
    steps: (f) => [
      ...pretexts(f),
      [
        "Ne donnez jamais un mot de passe ni un code reçu par SMS ou affiché dans une application, même à « votre banque ».",
        "Never share a password or a code received by text or shown in an app, even with “your bank”.",
      ],
      [
        "Ne validez aucune opération et ne faites aucun virement à la demande d’un appelant. Ne remettez jamais votre carte à un coursier.",
        "Never approve a transaction or make a transfer because a caller asks. Never hand your card to a courier.",
      ],
      [
        "Raccrochez, puis rappelez le numéro officiel que vous avez trouvé vous-même.",
        "Hang up, then call the official number you found yourself.",
      ],
      ...(f.has("phone")
        ? ([
            [
              "Téléphone soudain sans réseau : appelez votre opérateur, puis votre banque.",
              "Phone suddenly without service: call your carrier, then your bank.",
            ],
          ] as Pair[])
        : []),
      ...(["EU", "XX"].includes(f.country)
        ? []
        : ([
            [
              "Message douteux : ne cliquez pas et ne répondez pas" +
                reports[f.country][0],
              "Doubtful message: do not click and do not reply" +
                reports[f.country][1],
            ],
          ] as Pair[])),
    ],
    why: [
      "Un escroc peut connaître des détails exacts sur vous.",
      "A scammer can know accurate details about you.",
    ],
    verify: [
      "Vous savez par quel canal vérifier.",
      "You know which channel to use to verify.",
    ],
    limits: [
      "Le numéro affiché à l’écran peut être falsifié.",
      "The displayed caller number can be forged.",
    ],
  },
];
const places: Record<Entry["jurisdiction"], Pair> = {
  FR: ["France", "France"],
  EU: ["Union européenne", "European Union"],
  US: ["États-Unis", "United States"],
  UK: ["Royaume-Uni", "United Kingdom"],
  CA: ["Canada", "Canada"],
  CH: ["Suisse", "Switzerland"],
  ANY: ["Général", "General"],
};
export function recommend(
  en: boolean,
  exposed: Set<string>,
  pending: boolean,
  situation: Situation,
): Action[] {
  const lang = en ? 1 : 0;
  // French punctuation must not wrap to the next line.
  const say = (pair: Pair) =>
    pair[lang].replace(/« /g, "«\u00a0").replace(/ (?=[»:;?!])/g, "\u00a0");
  const facts: Facts = {
    ...situation,
    pending,
    empty: exposed.size === 0,
    has: (keys) => keys.split(" ").some((k) => exposed.has(k)),
    doubts: (keys) =>
      keys
        .split(" ")
        .some((k) => situation.doubt?.includes(k) && !exposed.has(k)),
  };
  const here = (where: Entry["jurisdiction"]) =>
    where === "ANY" ||
    where === situation.country ||
    (where === "EU" && situation.country === "FR");
  const keyInDoubt = facts.doubts(
    `${secret} ${access} question passkey otp totp recovery apikey privatekey card cvv pin ssn`,
  );
  const calm = situation.suspect && !situation.phished && !situation.fraud;
  // A message that looks like a scam must be checked before anything it claims.
  const first = (id: string) =>
    id === "phished"
      ? -1
      : // Money may be leaving right now: before any checking of the message.
        id === "respond"
        ? 0
        : (situation.suspect && id === "scope") ||
            // The same password opens the mailbox, which opens the rest.
            (situation.reuse && id === "reuse")
          ? 1
          : // What the message says is exposed comes before what is only in doubt.
            // Except a key or a card: that comes before caution about calls.
            id === "phishing"
            ? 4
            : id === "doubt"
              ? keyInDoubt
                ? 3
                : 5
              : id === "scope"
                ? 6
                : 2;
  return catalogue
    .filter(
      (entry) =>
        here(entry.jurisdiction) &&
        (entry.preventive ||
          !situation.purpose ||
          situation.purpose === "incident" ||
          // Something abnormal happened after all.
          (["respond", "hacked"].includes(entry.id) && situation.fraud) ||
          (entry.id === "phished" && situation.phished)) &&
        entry.applies(facts),
    )
    .map((entry) => ({ ...entry, when: entry.now?.(facts) ? 0 : entry.when }))
    .map((entry) =>
      // Only a doubtful message says this data leaked: check it first. The
      // actions stay, because a true notice can look like a scam.
      calm && !entry.when && !["scope", "phishing"].includes(entry.id)
        ? { ...entry, when: 1 as const }
        : entry,
    )
    .sort((a, b) => a.when - b.when || first(a.id) - first(b.id))
    .map((entry) => {
      const steps = entry.steps(facts).map(say);
      const own = local[situation.country]?.[entry.source];
      const [source, checkedOn, partly] = sources[
        own ?? entry.source
      ] as Source;
      return {
        id: entry.id,
        when: entry.when,
        priority: horizons[entry.when][lang],
        category: entry.group[lang],
        title: say(entry.title),
        steps,
        action: steps.join(" "),
        reason: say(entry.why),
        verify: say(entry.verify),
        limits: say(entry.limits),
        jurisdiction: places[entry.jurisdiction][lang],
        source,
        checkedOn,
        backing: entry.practice
          ? "practice"
          : (partly ?? (entry.partial || own ? "partial" : "read")),
        ...(entry.letter ? { letter: entry.letter } : {}),
      };
    });
}
