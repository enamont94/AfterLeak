// Tuple order is stable for presentation only. Persist logic by id, never by index.
export const taxonomyVersion = "2.1.0";
type Definition = [string, number, string, string, RegExp];
const definitions: Definition[] = [
  [
    "bank",
    0,
    "Coordonnées bancaires",
    "Bank details",
    /rib|coordonnees bancaires?|(?:donnees?|informations?|references?) bancaires?|(?:numeros? de )?comptes? bancaires?|releves? d identite bancaire|bank(?:ing)? (?:details|accounts?|information|data|records)|account numbers?|routing numbers?/,
  ],
  ["iban", 0, "IBAN", "IBAN", /ibans?/],
  ["bic", 0, "BIC", "BIC", /bics?|swift(?: codes?)?/],
  [
    "card",
    0,
    "Carte ou numéro de carte",
    "Card or card number",
    /(?:numeros? de )?cartes? (?:de (?:credit|debit|paiement)|bancaires?|bleues?)|numeros? de cartes?|(?:credit|debit|payment|bank) cards?|card (?:numbers?|details|data|information)|cb/,
  ],
  [
    "cvv",
    0,
    "Cryptogramme de carte",
    "Card security code",
    /cryptogrammes?(?: visuels?)?|cvv2?|cvc2?|card security codes?|codes? de securite de (?:la )?carte/,
  ],
  [
    "expiry",
    0,
    "Date d’expiration",
    "Expiry date",
    /dates? d expiration|dates? de fin de validite|dates? de validite de (?:la )?carte|expir(?:y|ation) dates?/,
  ],
  [
    "income",
    0,
    "Revenus",
    "Income",
    /revenus?|salaires?|remunerations?|income|salar(?:y|ies)|earnings|wages?/,
  ],
  [
    "password",
    1,
    "Mot de passe",
    "Password",
    /mots? de passe|mdp|passwords?|passcodes?|passphrases?/,
  ],
  [
    "hash",
    1,
    "Empreinte de mot de passe",
    "Password hash",
    /(?:empreintes?|hashs?|hachages?) (?:des? |du |de vos |de votre )?mots? de passe|mots? de passe (?:haches?|hashes?)|hashed passwords?|passwords? hashes|hash de mot de passe|password (?:hash(?:es)?|digests?)|hash(?:es)? of (?:your )?passwords?/,
  ],
  [
    "username",
    2,
    "Identifiant",
    "Username",
    /identifiants?(?: de connexion| de compte)?|noms? d utilisateur|user ?names?|login(?: ids?)?|user ids?|account ids?|login names?|credentials|pseudonymes?/,
  ],
  ["session", 2, "Session", "Session", /sessions?|cookies? de session/],
  [
    "token",
    2,
    "Jeton d’accès",
    "Access token",
    /jetons?(?: d acces| de session)?|(?:access |session |refresh |authentication )?tokens?/,
  ],
  [
    "question",
    2,
    "Question de récupération",
    "Recovery question",
    /questions? (?:de |de la )?(?:recuperation|securite|secretes?)|(?:security|recovery|secret) questions?/,
  ],
  [
    "name",
    3,
    "Nom",
    "Surname or full name",
    /noms?(?: de famille| complets?)?|(?:last |full |family |sur)?names?/,
  ],
  [
    "firstname",
    3,
    "Prénom",
    "First name",
    /prenoms?|(?:first|given|for) ?names?/,
  ],
  [
    "birthdate",
    3,
    "Date de naissance",
    "Date of birth",
    /dates? de naissance|dates?(?= et (?:le )?lieu de naissance)|dates?(?= and place of birth)|dates? of birth|birth ?dates?|dob|birthdays?/,
  ],
  [
    "birthplace",
    3,
    "Lieu de naissance",
    "Place of birth",
    /(?:lieu[x]?|villes?|communes?) de naissance|(?:places?|cit(?:y|ies)) of birth|birth ?places?/,
  ],
  [
    "address",
    3,
    "Adresse postale",
    "Postal address",
    /adresses?(?: (?:postales?|personnelles?|physiques?|de domicile|de livraison|de facturation))?|(?:postal |mailing |home |physical |street |shipping |residential |billing )?address(?:es)?|domicile/,
  ],
  [
    "nationality",
    3,
    "Nationalité",
    "Nationality",
    /nationalites?|nationalit(?:y|ies)|citizenship/,
  ],
  [
    "idcard",
    3,
    "Carte d’identité",
    "Identity card",
    /cartes? (?:nationales? )?d identite|cni|(?:national )?(?:identity|id) cards?|government ids?/,
  ],
  ["passport", 3, "Passeport", "Passport", /passe?ports?/],
  [
    "licence",
    3,
    "Permis de conduire",
    "Driving licence",
    /permis de conduire|driv(?:ing|er s|ers|er) licen[cs]es?/,
  ],
  [
    "proof",
    3,
    "Justificatif de domicile",
    "Proof of address",
    /(?:justificatifs?|preuves?|attestations?) de domicile|proof of (?:address|residence)|utility bills?/,
  ],
  ["signature", 3, "Signature", "Signature", /signatures?/],
  [
    "identity",
    3,
    "Identité",
    "Identity",
    /(?:donnees|documents?|pieces?) d identite|identites?(?! (?:de |du )(?:votre |l )?(?:employeur|prestataire|fournisseur))|identity(?: documents?| records?)?|etat civil/,
  ],
  [
    "ssn",
    4,
    "Numéro de sécurité sociale",
    "Social security number",
    /nirs?|ssns?|(?:numeros? de )?securite sociale|social security(?: numbers?)?/,
  ],
  [
    "health",
    4,
    "Données médicales",
    "Health records",
    /dossiers? medicaux|dossier medical|sante|donnees medicales|health(?:care)?(?: records?| information| data)?|medical (?:files?|records?|history|data|information)|diagnos(?:is|es)|diagnostics? (?:medicaux|medical)|(?:vos|votre|les) diagnostics?/,
  ],
  [
    "prescription",
    4,
    "Ordonnance",
    "Prescription",
    /ordonnances?|prescriptions?/,
  ],
  [
    "insurance",
    4,
    "Assurance maladie",
    "Health insurance",
    /assurances? maladie|health insurance|cartes? vitales?|medical insurance/,
  ],
  [
    "mutual",
    4,
    "Mutuelle",
    "Supplementary insurance",
    /mutuelles?|complementaires? sante|(?:supplementary|supplemental|private|complementary) (?:health )?insurance/,
  ],
  [
    "phone",
    5,
    "Téléphone",
    "Phone",
    /telephones?(?: portables?| mobiles?)?|mobiles?|portables?|(?:cell ?|smart)?phones?|numeros? de portable/,
  ],
  [
    "email",
    6,
    "Adresse e-mail",
    "Email",
    /adresses? (?:de )?(?:e ?mail|mail|courriel|electronique)s?|courriels?|e ?mails?(?: address(?:es)?)?|boites? mail|mails?/,
  ],
  [
    "ip",
    6,
    "Adresse IP",
    "IP address",
    /adresses? ip(?:v[46])?|ips?(?:v[46])?(?: address(?:es)?)?/,
  ],
  [
    "history",
    6,
    "Historique de navigation",
    "Browsing history",
    /historiques? (?:de navigation|des? recherches)|(?:browsing|browser|search|web) histor(?:y|ies)/,
  ],
  [
    "location",
    6,
    "Géolocalisation",
    "Location",
    /geolocalisations?|localisations?|coordonnees gps|gps|geolocations?|locations?(?: data)?/,
  ],
  [
    "device",
    6,
    "Identifiant d’appareil",
    "Device identifier",
    /identifiants? (?:d |de l |de votre )appareils?|device (?:ids?|identifiers?)|imei/,
  ],
  [
    "messages",
    6,
    "Messages privés",
    "Private messages",
    /messages? priv(?:e|es)|(?:private|direct|personal) messages?|correspondance privee|conversations? privees?/,
  ],
  [
    "employer",
    6,
    "Employeur",
    "Employer",
    /noms? (?:de l |de votre |du )employeur|employer names?|employeurs?|employers?/,
  ],
  [
    "payslip",
    6,
    "Bulletin de salaire",
    "Payslip",
    /(?:bulletins?|fiches?) de (?:salaire|paie|paye)|pay ?slips?|pay ?stubs?/,
  ],
  [
    "contract",
    6,
    "Informations contractuelles",
    "Contract information",
    /contrats?(?: de travail)?|(?:informations|donnees) contractuelles|contracts?|contractual (?:data|details|information)/,
  ],
  [
    "workaddress",
    6,
    "Adresse professionnelle",
    "Work address",
    /adresses? (?:professionnelles?|du bureau|de travail)|(?:work|business|office|professional) address(?:es)?/,
  ],
];
export const taxonomy = definitions.map(([id, group, fr, en]) => ({
  id,
  group,
  fr,
  en,
}));
// Prefer longer phrases at a given offset
// to prevent generic 'address' from masking 'email address' or 'IP address'.
const sources = definitions.map(([, , , , pattern], index) => ({
  pattern: new RegExp("\\b(?:" + pattern.source + ")\\b", "g"),
  index,
}));
export function mentions(text: string) {
  const candidates: { index: number; start: number; end: number }[] = [];
  for (const { pattern, index } of sources) {
    for (const hit of text.matchAll(pattern)) {
      const start = hit.index!;
      candidates.push({ index, start, end: start + hit[0].length });
    }
  }
  candidates.sort((a, b) => a.start - b.start || b.end - a.end);
  let covered = 0;
  return candidates.filter(({ start, end }) => {
    if (start < covered) return false;
    covered = end;
    return true;
  });
}
