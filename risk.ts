// Reviewed sources and scheduling assumptions in docs/RECOMMENDATION_SOURCES.md.
export const policyVersion = "2.0.0";
export type Action = {
  id: string;
  title: string;
  action: string;
  priority: string;
  reason: string;
  verify: string;
  source: string;
  category: string;
  checkedOn: string;
};
export type Context = { fraud: boolean; reuse: boolean; secured: boolean };
const refs = {
  breach:
    "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/que-faire-en-cas-de-fuite-de-donnees-personnelles",
  account:
    "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/piratage-de-compte",
  identity:
    "https://www.cnil.fr/fr/comment-reagir-face-une-usurpation-didentite",
  bank: "https://cnil.fr/fr/fuite-de-donnees-sur-internet-et-vol-de-votre-iban-comment-vous-proteger-si-vous-etes-concerne",
  card: "https://www.service-public.gouv.fr/particuliers/vosdroits/F31324",
  health:
    "https://www.ameli.fr/assure/adresses-et-contacts/vos-paiements-vos-remboursements/consulter-vos-derniers-remboursements",
  auth: "https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf#page=37",
};
const levels = [
  ["Information", "Information"],
  ["Vigilance", "Caution"],
  ["Modéré", "Moderate"],
  ["Élevé", "High"],
  ["Prioritaire", "Priority"],
];
const timeline = [
  ["Immédiatement", "Immediately"],
  ["Sous 24 h", "Within 24 hours"],
  ["Sous 7 jours", "Within 7 days"],
  ["Sous 30 jours", "Within 30 days"],
  ["En continu", "Ongoing"],
];
const groups = {
  bank: ["bank", "iban", "bic", "card", "cvv", "expiry"],
  card: ["card", "cvv", "expiry"],
  auth: ["password", "hash", "token", "session", "question", "username"],
  secret: ["password", "hash"],
  access: ["token", "session"],
  person: ["name", "firstname", "identity"],
  paper: ["passport", "licence", "idcard", "signature", "biometric", "tax"],
  medical: ["ssn", "health", "prescription", "insurance", "mutual"],
  private: ["ip", "messages", "history", "device", "location", "family"],
  work: ["income", "payslip", "employer", "contract", "workaddress"],
};

export function assess(
  en: boolean,
  confirmed: string[],
  possible: string[],
  context: Context,
) {
  const lang = en ? 1 : 0;
  const t = (fr: string, eng: string) => (en ? eng : fr);
  const certain = new Set(confirmed);
  const all = new Set([...confirmed, ...possible]);
  const has = (...keys: string[]) => keys.some((k) => all.has(k));
  const known = (...keys: string[]) => keys.some((k) => certain.has(k));
  const both = (a: string[], b: string[]) => has(...a) && has(...b);
  const eitherUncertain = (a: string[], b: string[]) =>
    !known(...a) || !known(...b);
  const pending = possible.some((k) => !certain.has(k));
  const { fraud, reuse, secured } = context;
  const risks = new Set<string>();
  let rank = 0;
  const addRisk = (severity: number, label: string, uncertain = false) => {
    // Possible exposure remains actionable, without assuming the event occurred.
    rank = Math.max(rank, uncertain ? Math.max(1, severity - 1) : severity);
    risks.add((uncertain ? t("À vérifier — ", "Verify — ") : "") + label);
  };
  const category = (keys: string[], severity: number, label: string) => {
    if (has(...keys)) addRisk(severity, label, !known(...keys));
  };
  const combo = (a: string[], b: string[], severity: number, label: string) => {
    if (both(a, b)) addRisk(severity, label, eitherUncertain(a, b));
  };
  const g = groups;
  if (fraud)
    addRisk(
      4,
      t(
        "Anomalie déjà signalée par vos soins",
        "Suspicious activity you reported",
      ),
    );
  if (!all.size && !fraud)
    addRisk(0, t("Périmètre à clarifier", "Scope still unknown"));
  category(
    [...g.person, "phone", "email", "username", "nationality", "birthplace"],
    1,
    t("Hameçonnage ciblé", "Targeted phishing"),
  );
  category(
    [...g.private, ...g.work, "address", "birthdate"],
    2,
    t("Atteinte à la vie privée", "Loss of privacy"),
  );
  category(
    g.medical,
    3,
    t(
      "Divulgation de données de santé ou d’assurance",
      "Disclosure of health or insurance information",
    ),
  );
  category(
    [...g.paper, "proof"],
    3,
    t("Usurpation d’identité", "Identity theft"),
  );
  category(
    ["iban", "bic", "bank"],
    2,
    t(
      "Prélèvement non autorisé ou fausse demande bancaire",
      "Unauthorized debit or fraudulent bank request",
    ),
  );
  category(g.card, 3, t("Fraude à la carte bancaire", "Card fraud"));
  category(
    g.access,
    4,
    t("Accès persistant à un compte", "Persistent account access"),
  );
  category(
    ["question"],
    2,
    t("Détournement de la récupération de compte", "Account recovery abuse"),
  );
  category(
    g.secret,
    secured ? 2 : 3,
    t("Prise de contrôle de compte", "Account takeover"),
  );
  if (reuse)
    category(
      g.secret,
      4,
      t(
        "Réutilisation du mot de passe sur plusieurs services",
        "Password reuse across services",
      ),
    );
  combo(
    ["email"],
    g.secret,
    secured ? 2 : 4,
    t(
      "Connexion frauduleuse si l’adresse correspond au secret",
      "Unauthorized sign-in if email and password match",
    ),
  );
  combo(
    ["phone"],
    ["iban"],
    3,
    t(
      "Faux conseiller connaissant votre IBAN",
      "Fake adviser who knows your IBAN",
    ),
  );
  if (!has("iban") || (!known("iban") && known(...g.bank)))
    combo(
      ["phone"],
      g.bank,
      3,
      t("Appel bancaire frauduleux", "Bank impersonation call"),
    );
  combo(
    ["phone"],
    [...g.person, ...g.paper, ...g.bank],
    3,
    t("Détournement de ligne mobile", "SIM swap"),
  );
  combo(
    g.person,
    ["proof"],
    3,
    t(
      "Dossier frauduleux avec justificatif de domicile",
      "Fraudulent application using proof of address",
    ),
  );
  combo(
    g.person,
    g.paper,
    3,
    t(
      "Réutilisation de documents à votre nom",
      "Misuse of documents in your name",
    ),
  );
  combo(
    ["address"],
    ["birthdate"],
    3,
    t(
      "Usurpation avec adresse et date de naissance",
      "Impersonation using address and birth date",
    ),
  );
  combo(
    g.medical,
    g.person,
    3,
    t(
      "Informations médicales rattachées à votre identité",
      "Health records linked to your identity",
    ),
  );

  const items = new Map<string, Action>();
  type Pair = [string, string];
  function add(
    id: string,
    when: number,
    source: keyof typeof refs,
    group: Pair,
    title: Pair,
    steps: Pair,
    why: Pair,
    verify: Pair,
  ) {
    items.set(id, {
      id,
      priority: timeline[when][lang],
      category: group[lang],
      title: title[lang],
      action: steps[lang],
      reason: why[lang],
      verify: verify[lang],
      source: refs[source],
      checkedOn: "2026-12-21",
    });
  }
  const general: Pair = ["Incident", "Incident"],
    bank: Pair = ["Banque", "Banking"],
    account: Pair = ["Compte", "Account"];
  if (fraud)
    add(
      "respond",
      0,
      "breach",
      general,
      ["Signaler l’anomalie", "Report suspicious activity"],
      [
        "Prévenez le service concerné par son canal officiel. En cas de débit inconnu, contactez immédiatement la banque. Conservez les preuves et déposez plainte en cas de fraude.",
        "Alert the affected service through its official channel. For an unknown charge contact the bank immediately. Save evidence and report fraud to police.",
      ],
      [
        "Une anomalie concrète demande une intervention rapide.",
        "An actual warning sign calls for rapid action.",
      ],
      [
        "Signalement enregistré et preuves conservées.",
        "Report logged and evidence saved.",
      ],
    );
  add(
    "scope",
    0,
    "breach",
    general,
    ["Vérifier la notification", "Check the notice"],
    [
      "Ouvrez directement le site officiel de l’organisme. Vérifiez la date, le compte et les données concernés sans utiliser les liens reçus.",
      "Open the organization’s official site directly. Check the date, account and affected data without using links in the message.",
    ],
    [
      "Une fausse alerte peut servir à voler vos accès.",
      "A fake alert may solicit credentials.",
    ],
    [
      "Source vérifiée ou demande adressée à l’organisme.",
      "Source checked or clarification requested.",
    ],
  );
  if (has(...g.card))
    add(
      "card",
      0,
      "card",
      bank,
      ["Vérifier la carte", "Check your card"],
      [
        "Contactez l’émetteur via son application pour décider des mesures à prendre. Si vous repérez un paiement frauduleux par carte, faites opposition sans délai.",
        "Contact the issuer through its app for next steps. If you see a fraudulent card payment, block the card immediately.",
      ],
      [
        "Une carte compromise peut permettre des achats non autorisés.",
        "Compromised card details could enable unauthorized purchases.",
      ],
      [
        "Avis de la banque obtenu et carte bloquée si nécessaire.",
        "Issuer consulted and card blocked if needed.",
      ],
    );
  if (has(...g.secret) && !secured)
    add(
      "password",
      0,
      "account",
      account,
      ["Changer le mot de passe", "Change the password"],
      [
        "Si le secret a pu fuiter, ouvrez le service officiel et remplacez-le par un mot de passe long et unique.",
        "If the secret may have leaked, open the official service and replace it with a long, unique password.",
      ],
      [
        "Un tiers pourrait se connecter à votre place.",
        "Someone could sign in as you.",
      ],
      [
        "Nouveau secret actif pour ce compte.",
        "New password active for this account.",
      ],
    );
  if (has(...g.secret) && reuse)
    add(
      "reuse",
      0,
      "account",
      account,
      ["Remplacer les copies", "Replace reused passwords"],
      [
        "Repérez les autres services utilisant ce mot de passe. Choisissez un secret différent pour chacun, en commençant par votre messagerie.",
        "Identify other services using this password. Set a different one for each, starting with your email.",
      ],
      [
        "Un seul secret peut ouvrir plusieurs comptes.",
        "One leaked password can unlock multiple accounts.",
      ],
      [
        "Chaque compte a son propre mot de passe.",
        "Each account has a unique password.",
      ],
    );
  if (has(...g.access, ...g.secret, "question"))
    add(
      "session",
      0,
      "account",
      account,
      ["Contrôler les accès", "Review access"],
      [
        "Vérifiez les connexions et moyens de récupération. Conservez une preuve puis fermez les sessions inconnues. Demandez au support de révoquer tout jeton exposé.",
        "Check sign-ins and recovery details. Save evidence before closing unknown sessions. Ask support to revoke any exposed token.",
      ],
      [
        "Une session peut survivre au changement de mot de passe.",
        "Sessions may remain active after a password change.",
      ],
      [
        "Accès inconnus révoqués ou support saisi.",
        "Unrecognized access removed or support notified.",
      ],
    );
  if (has(...g.bank))
    add(
      "bank",
      0,
      "bank",
      bank,
      ["Examiner les opérations", "Inspect transactions"],
      [
        "Ouvrez votre espace bancaire et vérifiez les prélèvements et virements. Signalez immédiatement toute opération inconnue.",
        "Open online banking and review debits and transfers. Report unknown transactions immediately.",
      ],
      [
        "Un IBAN exposé peut faciliter des demandes de prélèvement abusives.",
        "An exposed IBAN can facilitate fraudulent debit requests.",
      ],
      [
        "Opérations vérifiées et anomalies signalées.",
        "Transactions reviewed and anomalies reported.",
      ],
    );
  if (has("phone"))
    add(
      "phone",
      0,
      "bank",
      ["Téléphone", "Phone"],
      ["Vérifier la ligne mobile", "Check mobile service"],
      [
        "Si votre ligne cesse de fonctionner sans explication, contactez immédiatement votre opérateur depuis une autre ligne. Vérifiez les changements de SIM.",
        "If service stops unexpectedly, call your carrier immediately from another line. Check for SIM changes.",
      ],
      [
        "Une SIM détournée peut recevoir vos codes.",
        "A hijacked SIM can receive your codes.",
      ],
      [
        "Service normal ou opérateur contacté.",
        "Normal service or carrier contacted.",
      ],
    );
  if (pending || !all.size)
    add(
      "clarify",
      1,
      "breach",
      general,
      ["Clarifier les incertitudes", "Resolve uncertainty"],
      [
        "Demandez quelles données ont réellement été consultées. Mettez votre sélection à jour avec la réponse.",
        "Ask what data was actually accessed. Update your selection with the reply.",
      ],
      [
        "Une mention seule ne suffit pas à établir une exposition.",
        "A mention alone does not establish exposure.",
      ],
      [
        "Périmètre confirmé ou question en attente de réponse.",
        "Scope confirmed or inquiry pending.",
      ],
    );
  if (has(...g.auth, "email"))
    add(
      "mfa",
      1,
      "auth",
      account,
      ["Vérifier le second facteur", "Check the second factor"],
      [
        "Vérifiez la double authentification du compte. Activez-la si possible et contrôlez les méthodes enregistrées.",
        "Check two-factor authentication. Enable it where available and review registered methods.",
      ],
      [
        "Un deuxième facteur limite les risques liés au vol du mot de passe.",
        "A second factor limits harm from password theft.",
      ],
      [
        "Protection vérifiée ou indisponibilité constatée.",
        "Protection verified or unavailable.",
      ],
    );
  if (has(...g.paper, "proof", "ssn") || both(["address"], ["birthdate"]))
    add(
      "identity",
      1,
      "identity",
      ["Identité", "Identity"],
      ["Préserver les preuves", "Preserve evidence"],
      [
        "Conservez l’avis et les échanges en lieu sûr. Si une démarche à votre nom vous est inconnue, contactez l’organisme concerné et rassemblez les justificatifs.",
        "Save the notice and correspondence securely. If you find an unfamiliar application in your name, contact the organization and gather evidence.",
      ],
      [
        "Les documents officiels sont difficiles à remplacer.",
        "Identity credentials can be difficult to replace.",
      ],
      [
        "Dossier conservé et anomalies signalées.",
        "Evidence stored and anomalies reported.",
      ],
    );
  if (has(...g.medical))
    add(
      "records",
      1,
      "breach",
      ["Santé", "Health"],
      ["Délimiter les dossiers touchés", "Clarify affected records"],
      [
        "Joignez le professionnel ou l’assureur par un canal habituel. Demandez quels documents sont concernés.",
        "Contact the provider or insurer through a known channel. Ask which records are affected.",
      ],
      [
        "Un message personnalisé peut exploiter des informations sensibles.",
        "Sensitive details can lend credibility to impersonation.",
      ],
      [
        "Dossiers identifiés ou réponse demandée.",
        "Records identified or clarification requested.",
      ],
    );
  if (has(...g.private, ...g.work))
    add(
      "privacy",
      1,
      "breach",
      ["Vie privée", "Privacy"],
      ["Vérifier la diffusion", "Check distribution"],
      [
        "Demandez au service concerné si les données ont été rendues publiques. Si oui, demandez leur retrait par le canal officiel.",
        "Ask the service whether the information was made public. If so, request removal through the official channel.",
      ],
      [
        "La diffusion peut prolonger l’atteinte à la vie privée.",
        "Publication can extend the impact of a privacy breach.",
      ],
      [
        "Diffusion vérifiée ou demande envoyée.",
        "Distribution checked or request sent.",
      ],
    );
  add(
    "follow",
    2,
    "breach",
    general,
    ["Revoir les réponses", "Review updates"],
    [
      "Relisez les réponses reçues. Relancez le service en cas de doute et adaptez votre plan.",
      "Review replies. Follow up on open questions and adjust the plan.",
    ],
    ["Le périmètre annoncé peut évoluer.", "The reported scope may change."],
    ["Dernières informations intégrées.", "Latest information incorporated."],
  );
  if (has(...g.medical))
    add(
      "reimbursements",
      3,
      "health",
      ["Santé", "Health"],
      ["Relire les remboursements", "Review reimbursements"],
      [
        "Consultez vos relevés dans votre compte habituel. Contactez votre caisse dès qu’un soin inconnu apparaît.",
        "Review statements in your usual insurance portal. Report unfamiliar claims as soon as you spot them.",
      ],
      [
        "Une erreur ou un usage indu peut apparaître plus tard.",
        "Errors or misuse may surface later.",
      ],
      ["Relevés contrôlés.", "Statements checked."],
    );
  if (has(...g.bank))
    add(
      "statement",
      3,
      "bank",
      bank,
      ["Contrôler le relevé suivant", "Review the next statement"],
      [
        "Comparez les nouveaux débits à vos autorisations. Contestez toute anomalie dès sa découverte.",
        "Compare new debits with authorizations. Dispute anomalies as soon as discovered.",
      ],
      [
        "Un débit peut apparaître après le premier contrôle.",
        "Charges may appear after the first check.",
      ],
      ["Nouveaux débits vérifiés.", "New debits reviewed."],
    );
  add(
    "phishing",
    4,
    "breach",
    ["Contacts", "Contacts"],
    ["Déjouer les sollicitations", "Challenge unsolicited requests"],
    [
      "Ne donnez aucun code à un interlocuteur inattendu. Raccrochez et rappelez le service au numéro officiel avant toute validation.",
      "Never disclose a code to an unexpected caller. Hang up and call the official number before approving anything.",
    ],
    [
      "Un escroc peut connaître des détails exacts.",
      "Scammers may know genuine personal details.",
    ],
    [
      "Canal de vérification identifié. Gardez cette habitude.",
      "Verification channel identified. Keep using it.",
    ],
  );
  return {
    level: levels[rank][lang],
    risks: [...risks],
    actions: [...items.values()],
  };
}
