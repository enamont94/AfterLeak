// Versioned remediation knowledge. Each entry links its source; see docs/ENGINES.md.
export const policyVersion = "3.1.0";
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
  letter?: string;
};
export const horizons: readonly Pair[] = [
  ["Immédiatement", "Immediately"],
  ["Sous 24 h", "Within 24 hours"],
  ["Sous 7 jours", "Within 7 days"],
  ["Sous 30 jours", "Within 30 days"],
  ["Sous 90 jours", "Within 90 days"],
  ["En continu", "Ongoing"],
];
export const sources = {
  breach: [
    "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/que-faire-en-cas-de-fuite-de-donnees-personnelles",
    "2026-12-22",
  ],
  account: [
    "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/piratage-de-compte",
    "2026-12-21",
  ],
  identity: [
    "https://www.cnil.fr/fr/comment-reagir-face-une-usurpation-didentite",
    "2026-12-21",
  ],
  iban: [
    "https://www.cnil.fr/fr/fuite-de-donnees-sur-internet-et-vol-de-votre-iban-comment-vous-proteger-si-vous-etes-concerne",
    "2026-12-22",
  ],
  debit: [
    "https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/prelevements-bancaires-comment-vous-opposer-des-prelevements-indus",
    "2026-12-22",
  ],
  ficoba: [
    "https://www.service-public.gouv.fr/particuliers/vosdroits/F2233",
    "2026-12-22",
  ],
  card: [
    "https://www.service-public.gouv.fr/particuliers/vosdroits/F31324",
    "2026-12-21",
  ],
  health: [
    "https://www.ameli.fr/assure/adresses-et-contacts/vos-paiements-vos-remboursements/consulter-vos-derniers-remboursements",
    "2026-12-21",
  ],
  auth: [
    "https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf#page=37",
    "2026-12-21",
  ],
  help: ["https://17cyber.gouv.fr/", "2026-12-22"],
  scam: [
    "https://www.cnil.fr/fr/spam-phishing-arnaques-signaler-pour-agir",
    "2026-12-22",
  ],
  freeze: [
    "https://consumer.ftc.gov/articles/credit-freezes-and-fraud-alerts",
    "2026-12-22",
  ],
} as const;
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
};
export type Country = "FR" | "EU" | "US" | "XX";
type Facts = Situation & {
  has: (keys: string) => boolean;
  empty: boolean;
  pending: boolean;
};
type Entry = {
  id: string;
  when: number;
  source: keyof typeof sources;
  /** Where the procedure exists. ANY: general practice. */
  jurisdiction: "FR" | "EU" | "US" | "ANY";
  group: Pair;
  applies: (f: Facts) => boolean;
  title: Pair;
  steps: (f: Facts) => Pair[];
  why: Pair;
  verify: Pair;
  limits: Pair;
  letter?: string;
};
const secret = "password hash",
  access = "token session",
  account = "iban bank bic",
  papers = "passport idcard licence identity signature biometric tax ssn proof";
const incident: Pair = ["Incident", "Incident"],
  bank: Pair = ["Banque", "Banking"],
  login: Pair = ["Compte", "Account"],
  identity: Pair = ["Identité", "Identity"],
  health: Pair = ["Santé", "Health"],
  privacy: Pair = ["Vie privée", "Privacy"];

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
    steps: () => [
      [
        "Débit inconnu : appelez votre banque au numéro inscrit sur votre carte ou dans son application.",
        "Unknown charge: call your bank on the number printed on your card or shown in its app.",
      ],
      [
        "Conservez les preuves : captures, relevés, numéros, messages.",
        "Keep evidence: screenshots, statements, phone numbers, messages.",
      ],
      [
        "En cas de fraude, déposez plainte. En France, le 17Cyber oriente gratuitement les victimes.",
        "If fraud occurred, report it to the police. In France, 17Cyber guides victims free of charge.",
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
      "Un remboursement dépend de votre situation et de l’examen de la banque.",
      "Any refund depends on your situation and the bank’s review.",
    ],
    letter: "bank",
  },
  {
    id: "phished",
    when: 0,
    source: "scam",
    jurisdiction: "ANY",
    group: incident,
    applies: (f) => f.phished,
    title: [
      "Bloquer ce que vous avez transmis",
      "Lock down what you handed over",
    ],
    steps: () => [
      [
        "Carte ou compte bancaire : appelez votre banque maintenant, au numéro inscrit sur votre carte. Si vous avez donné le numéro de carte, demandez l’opposition.",
        "Card or bank account: call your bank now, using the number on your card. If you gave the card number, ask to block the card.",
      ],
      [
        "Mot de passe : changez-le partout où il sert, puis déconnectez les autres appareils.",
        "Password: change it everywhere you use it, then sign out other devices.",
      ],
      [
        "Fichier ouvert ou logiciel installé : coupez Internet sur l’appareil et lancez une analyse antivirus.",
        "File opened or software installed: disconnect the device from the internet and run an antivirus scan.",
      ],
      [
        "Gardez le message comme preuve. En France, signalez un e-mail à Signal Spam et un SMS au 33700.",
        "Keep the message as evidence and report it. In the US, use reportfraud.ftc.gov.",
      ],
    ],
    why: [
      "Les fraudeurs utilisent souvent ces informations dans l’heure.",
      "Scammers often use these details within the hour.",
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
    id: "card",
    when: 0,
    source: "card",
    jurisdiction: "ANY",
    group: bank,
    applies: (f) => f.has("card cvv"),
    title: ["Sécuriser votre carte", "Secure your card"],
    steps: (f) =>
      f.cardComplete
        ? [
            [
              "Le numéro et le cryptogramme sont exposés : demandez à votre banque l’opposition et le remplacement de la carte.",
              "The number and security code are exposed: ask your bank to block and replace the card.",
            ],
            [
              "Vérifiez les derniers paiements et contestez ceux que vous ne reconnaissez pas.",
              "Review recent payments and dispute any you do not recognize.",
            ],
          ]
        : [
            [
              "Demandez à votre banque si la carte doit être remplacée. Un numéro tronqué ne l’exige généralement pas.",
              "Ask your bank whether the card needs replacing. A truncated number usually does not require it.",
            ],
            [
              "En cas de paiement inconnu, faites opposition sans attendre.",
              "If you see an unknown payment, block the card right away.",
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
      "L’opposition est irréversible et peut être facturée par certaines banques.",
      "Blocking a card is permanent and some banks may charge for it.",
    ],
  },
  {
    id: "password",
    when: 0,
    source: "account",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.has(secret) && !f.secured,
    title: ["Changer le mot de passe exposé", "Change the exposed password"],
    steps: () => [
      [
        "Ouvrez le service depuis votre favori ou son application.",
        "Open the service from your bookmark or its app.",
      ],
      [
        "Choisissez un mot de passe long, utilisé nulle part ailleurs.",
        "Choose a long password you use nowhere else.",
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
    source: "account",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.has(secret) && f.reuse,
    title: [
      "Changer ce mot de passe partout ailleurs",
      "Change this password everywhere else",
    ],
    steps: () => [
      [
        "Commencez par votre messagerie : elle permet de réinitialiser vos autres comptes.",
        "Start with your email account: it can reset your other accounts.",
      ],
      [
        "Continuez par la banque, les impôts et les réseaux sociaux. Un gestionnaire de mots de passe facilite la suite.",
        "Continue with banking, taxes and social networks. A password manager makes the rest easier.",
      ],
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
    applies: (f) => f.has(`${secret} ${access} question`),
    title: ["Fermer les accès ouverts", "Close open access"],
    steps: () => [
      [
        "Dans les réglages du compte, déconnectez les appareils que vous ne reconnaissez pas.",
        "In the account settings, sign out any device you do not recognize.",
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
    when: 0,
    source: "iban",
    jurisdiction: "ANY",
    group: bank,
    applies: (f) => f.has("iban bank"),
    title: ["Vérifier vos opérations bancaires", "Review your bank activity"],
    steps: () => [
      [
        "Contrôlez les prélèvements et virements récents dans votre espace habituel.",
        "Check recent debits and transfers in your usual online banking.",
      ],
      [
        "Signalez toute opération inconnue à votre banque.",
        "Report any unknown transaction to your bank.",
      ],
    ],
    why: [
      "Un IBAN exposé peut servir à un prélèvement abusif.",
      "An exposed IBAN can be used for an abusive direct debit.",
    ],
    verify: ["Opérations vérifiées.", "Transactions reviewed."],
    limits: [
      "Changer de compte n’est généralement pas nécessaire sans anomalie.",
      "Changing accounts is usually unnecessary without an anomaly.",
    ],
  },
  {
    id: "scope",
    when: 0,
    source: "breach",
    jurisdiction: "ANY",
    group: incident,
    applies: (f) => f.notice || f.suspect,
    title: ["Vérifier l’alerte à la source", "Check the alert at its source"],
    steps: () => [
      [
        "N’utilisez aucun lien ni numéro contenu dans le message.",
        "Do not use any link or phone number from the message.",
      ],
      [
        "Tapez vous-même l’adresse du site officiel et cherchez l’annonce de l’incident.",
        "Type the official website address yourself and look for the incident notice.",
      ],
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
    applies: (f) => f.pending || f.empty,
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
      "Dans l’Union européenne, l’organisme a en principe un mois pour répondre, ou trois si la demande est complexe.",
      "In the European Union, the organization generally has one month to reply, or three for complex requests.",
    ],
    letter: "access",
  },
  {
    id: "mfa",
    when: 1,
    source: "auth",
    jurisdiction: "ANY",
    group: login,
    applies: (f) => f.has(`${secret} ${access} question username email`),
    title: [
      "Activer la double authentification",
      "Turn on two-factor authentication",
    ],
    steps: () => [
      [
        "Commencez par votre messagerie, puis le compte concerné.",
        "Start with your email account, then the affected account.",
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
      "Second facteur actif, codes de secours rangés.",
      "Second factor active, backup codes stored.",
    ],
    limits: [
      "Un code communiqué à un escroc annule cette protection.",
      "Giving a code to a scammer defeats this protection.",
    ],
  },
  {
    id: "phone",
    when: 1,
    source: "iban",
    jurisdiction: "ANY",
    group: ["Téléphone", "Phone"],
    applies: (f) =>
      f.has("phone") && f.has(`${papers} birthdate ${account} card`),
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
    when: 1,
    source: "identity",
    jurisdiction: "ANY",
    group: identity,
    applies: (f) =>
      f.has(`${papers} payslip`) || (f.has("address") && f.has("birthdate")),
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
    when: 1,
    source: "freeze",
    jurisdiction: "US",
    group: identity,
    applies: (f) =>
      f.has("ssn tax licence passport idcard identity") ||
      (f.has("birthdate") && f.has("address")),
    title: ["Geler votre dossier de crédit", "Freeze your credit"],
    steps: () => [
      [
        "Demandez un gel gratuit à Equifax, Experian et TransUnion.",
        "Request a free freeze from Equifax, Experian and TransUnion.",
      ],
      [
        "Relisez vos rapports de crédit et signalez tout usage inconnu sur IdentityTheft.gov.",
        "Review your credit reports and report any misuse at IdentityTheft.gov.",
      ],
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
    source: "help",
    jurisdiction: "ANY",
    group: privacy,
    applies: (f) => f.has("health messages prescription intimate"),
    title: ["Ne pas céder à un chantage", "Do not give in to extortion"],
    steps: () => [
      [
        "Si vous recevez une menace, ne payez pas et ne répondez pas.",
        "If you receive a threat, do not pay and do not reply.",
      ],
      [
        "Gardez les preuves, bloquez l’expéditeur et demandez de l’aide au 17Cyber ou à la police.",
        "Keep evidence, block the sender and seek help from 17Cyber (France) or the police.",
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
    source: "breach",
    jurisdiction: "ANY",
    group: ["Travail", "Work"],
    applies: (f) =>
      f.has("workaddress") ||
      (f.has("employer") && f.has(`${secret} username`)),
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
    when: 2,
    source: "breach",
    jurisdiction: "EU",
    group: health,
    applies: (f) => f.has("health prescription insurance mutual"),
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
    when: 2,
    source: "breach",
    jurisdiction: "EU",
    group: privacy,
    applies: (f) =>
      f.has("health messages prescription history location family"),
    title: ["Faire retirer ce qui est public", "Have public copies removed"],
    steps: () => [
      [
        "Demandez à l’organisme si vos données ont été publiées.",
        "Ask the organization whether your data was published.",
      ],
      [
        "Si vous trouvez une page, demandez son retrait au site et son déréférencement au moteur de recherche.",
        "If you find a page, ask the site to remove it and the search engine to delist it.",
      ],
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
    when: 2,
    source: "breach",
    jurisdiction: "ANY",
    group: incident,
    applies: () => true,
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
    applies: (f) => f.has(`${account} card cvv expiry`),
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
      "En France, vous avez 13 mois pour contester, mais souvent 70 jours si le paiement part hors de l’Espace économique européen. N’attendez pas.",
      "Deadlines vary. In France: 13 months, but often 70 days for payments outside the European Economic Area. Do not wait.",
    ],
    letter: "bank",
  },
  {
    id: "reimbursements",
    when: 3,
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
    when: 3,
    source: "ficoba",
    jurisdiction: "FR",
    group: identity,
    applies: (f) => f.fraud && f.has(`${papers} ${account}`),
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
      "Démarche utile en cas d’anomalie. L’administration ne la recommande pas sans mouvement suspect.",
      "Useful when something is wrong. The tax authority does not advise it without suspicious activity.",
    ],
  },
  {
    id: "watch90",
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
    id: "phishing",
    when: 5,
    source: "breach",
    jurisdiction: "ANY",
    group: ["Contacts", "Contacts"],
    applies: () => true,
    title: [
      "Vérifier toute demande inattendue",
      "Verify every unexpected request",
    ],
    steps: () => [
      [
        "Ne donnez jamais un code reçu par SMS ou affiché dans une application, même à « votre banque ».",
        "Never share a code received by text or shown in an app, even with “your bank”.",
      ],
      [
        "Raccrochez, puis rappelez le numéro officiel que vous avez trouvé vous-même.",
        "Hang up, then call the official number you found yourself.",
      ],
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
  };
  const here = (where: Entry["jurisdiction"]) =>
    where === "ANY" ||
    where === situation.country ||
    (where === "EU" && situation.country === "FR");
  // A message that looks like a scam must be checked before anything it claims.
  const first = (id: string) =>
    situation.suspect && id === "scope" ? 0 : id === "phished" ? -1 : 1;
  return catalogue
    .filter((entry) => here(entry.jurisdiction) && entry.applies(facts))
    .sort((a, b) => a.when - b.when || first(a.id) - first(b.id))
    .map((entry) => {
      const steps = entry.steps(facts).map(say);
      const [source, checkedOn] = sources[entry.source];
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
        ...(entry.letter ? { letter: entry.letter } : {}),
      };
    });
}
