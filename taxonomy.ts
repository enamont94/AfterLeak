// Tuple order is stable for presentation only. Persist logic by id, never by index.
export const taxonomyVersion = "3.5.0";
type Definition = [string, number, string, string, RegExp];
const definitions: Definition[] = [
  [
    "bank",
    0,
    "Coordonnées bancaires",
    "Bank details",
    /ribs?|coord(?:onnees?)? bancaires?|releves? (?:de compte |de comptes )?bancaires?|bank (?:account )?statements?|bank or (?:social security|card|credit card) (?:details|information|data)|mandats? de prelevement|(?:donnees?|informations?|references?) bancaires?|(?:numeros? de )?comptes? bancaires?|releves? d identite bancaire|bank(?:ing)? (?:details|accounts?|information|data|records)|account numbers?|routing numbers?|financial (?:account )?(?:information|data|details|accounts?)|(?:donnees|informations) financieres/,
  ],
  ["iban", 0, "IBAN", "IBAN", /ibans?/],
  ["bic", 0, "BIC", "BIC", /bics?|swift(?: codes?)?/],
  [
    "card",
    0,
    "Carte ou numéro de carte",
    "Card or card number",
    /(?:numeros? de )?cartes? (?:de (?:credit|debit|paiement)|bancaires?|bleues?)|numeros? de cartes?|(?:credit|debit|payment|bank) cards?|(?:full |complete )?card (?:numbers?|details|data|information)|numeros? (?:complets? )?de (?:la |votre |vos |ma )?cartes?(?: bancaires?)?|cartes? enregistrees?|cb/,
  ],
  // A truncated number cannot pay for anything: it must not trigger a card block.
  [
    "cardpartial",
    0,
    "Numéro partiel de carte",
    "Partial card number",
    /(?:(?:4|four|quatre) )?(?:derniers? chiffres?|last (?:4|four)(?: digits?)?|final (?:4|four) digits) (?:de |du |des |of )?(?:(?:votre|vos|la|le|your|the|numero) (?:de )?)*(?:(?:credit |debit |payment |bank )?cards?(?: numbers?)?|cartes?(?: (?:bancaires?|de (?:paiement|credit)))?)|(?:truncated|partial|masked) (?:(?:credit|debit|payment|bank) )?card (?:numbers?|details|data)|numeros? (?:partiels?|tronques?|masques?) de (?:votre |la )?cartes?(?: bancaires?)?|numeros? de cartes?(?: bancaires?)? (?:partiels?|tronques?)|(?:(?:4|quatre) derniers|derniers) chiffres|last (?:4|four)(?: digits)?/,
  ],
  [
    "cvv",
    0,
    "Cryptogramme de carte",
    "Card security code",
    /cryptogrammes?(?: visuels?)?|cvv2?|cvc2?|card security codes?|codes? de securite de (?:la )?carte|codes? a (?:3|trois) chiffres|(?:3|three) digits? on the back|(?:3|trois) chiffres (?:figurant |inscrits |situes )?au (?:dos|verso)|(?<=(?:card|expir)[^.]{0,60})security codes?/,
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
    /ressources (?:mensuelles?|annuelles?|du foyer)|revenus?|salaires?|remunerations?|income|salar(?:y|ies)|earnings|wages?|compensation (?:information|data|details)/,
  ],
  [
    "password",
    1,
    "Mot de passe",
    "Password",
    /(?<!(?:gestionnaires?|coffre) de )mots? de pass(?:e|es)?|mdp|codes? secrets?|passwords?(?! (?:managers?|vaults?))|passcodes?|passphrases?/,
  ],
  [
    "hash",
    1,
    "Empreinte de mot de passe",
    "Password hash",
    /(?:empreintes?|hashs?|hachages?) (?:des? |du |de vos |de votre )?mots? de passe|mots? de passe (?:sous forme )?(?:hache[es]*|hashe[es]*)|(?:version|forme|empreintes?) hachee?s?(?: et salee?s?)? (?:de |des |du )(?:votre |vos )?mots? de passe|hash de (?:votre )?password|hashed passwords?|passwords? hashes|empreintes? (?:chiffrees?|cryptographiques?|numeriques?)?[ ,]*(?:\w+[ ,]+)?(?:de |des |du )(?:votre |vos )?mots? de passe|hashed (?:version|copy|form|value)s? of (?:your |the )?passwords?|(?:salted |encrypted )?hash(?:es)? (?:of|for) (?:your |the )?passwords?|hash de mot de passe|password (?:hash(?:es)?|digests?)|hash(?:es)? of (?:your )?passwords?/,
  ],
  [
    "username",
    2,
    "Identifiant",
    "Username",
    /identifiants?(?: de connexion| de compte)?(?! (?:fiscal|fiscaux|unique|publicitaires?|(?:d |de l |de votre )(?:appareil|telephone)))|noms? d utilisateur|user ?names?|login(?: ids?| names?)?|user ids?|account ids?|credentials|pseudonymes?/,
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
    /noms?(?! de votre premier)(?: de famille| complets?)?|(?<!in (?:your|our) )(?:last |full |family |sur)?names?/,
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
    /(?<!(?:ete|est|sont|avons|ont|a|sera|seront|etre|avait) )adresses?(?: (?:postales?|personnelles?|physiques?|de domicile|de livraison|de facturation))?|(?:postal |mailing |home |physical |street |shipping |residential |billing )?address(?:es)?|domicile/,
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
    /(?:numeros? de )?cartes? (?:nationales? )?d identite|cni|(?:national )?(?:identity|id) cards?|(?:government|state) (?:issued )?(?:ids?|identification)(?: (?:cards?|numbers?))?|(?:id|identity) documents?/,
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
    /(?:justificatifs?|preuves?|attestations?) de domicile|proof of (?:address|residence)|utility bills?|factures? d (?:electricite|energie|eau)|electricity bills?/,
  ],
  ["signature", 3, "Signature", "Signature", /signatures?/],
  [
    "identity",
    3,
    "Identité",
    "Identity",
    /(?:donnees|documents?|pieces?) d identite|(?<!(?:usurpation|vol|usurper|confirmer|verifier|justifier) (?:de |d )?(?:votre |l )?)identites?(?! (?:de |du )(?:votre |l )?(?:employeur|prestataire|fournisseur))|(?<!(?:confirm|verify|prove) your )identity(?! (?:theft|fraud|protection|monitoring))(?: documents?| records?)?|etat civil/,
  ],
  [
    "ssn",
    4,
    "Numéro de sécurité sociale",
    "Social security number",
    /nirs?|(?:n|no|num|numeros?)(?: de)? secu|national insurance(?: numbers?)?|ninos?|ssns?|(?:numeros? de )?securite sociale|soc(?:ial)? (?:sec|security|insurance)(?: numbers?)?|numeros? d assurance sociale/,
  ],
  [
    "health",
    4,
    "Données médicales",
    "Health records",
    /(?:medical|health) conditions?|certificats? medicaux|medical (?:notes?|certificates?|reports?|results?|details)|pathologies?|motifs? (?:medical|medicaux|de consultation)|analyses? medicales?|fiches? (?:sanitaires?|de soins|medicales?)|(?:votre|vos) traitements?|soins en cours|notes? (?:about|on) your treatment|treatments?|traitements? medicaux|allergies|comptes? rendus? de consultation|documents? medicaux|(?:treatment|clinical|patient|diagnostic) (?:information|data|details|records?|notes?)|(?:lab(?:oratory)?|test) results?|examens? (?:biologiques?|medicaux)|informations? (?:medicales?|cliniques?|de sante)|comptes? rendus? (?:medicaux|medical|d hospitalisation)|resultats? (?:d examens?|medicaux|d analyses?)|questionnaires? medicaux|dossiers? medicaux|dossier medical|sante|donnees? medicales?|antecedents medicaux|medical history|health(?:care)?(?: records?| information| data)?|medical (?:files?|records?|history|data|information)|diagnos(?:is|es)|diagnostics? (?:medicaux|medical)|(?:vos|votre|les) diagnostics?/,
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
    /(?:numeros? de )?cartes? vitales?|(?:provincial )?health card(?: numbers?)?|nhs numbers?|carte europeenne|assurances? maladie|health insurance|medicare(?: numbers?)?|medicaid(?: numbers?)?|cartes? vitales?|medical insurance/,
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
    /telefones?|(?:numeros? de )?tel|fone(?: numbers?)?|telephones?(?: portables?| mobiles?)?|(?<!(?:t|free|sfr|orange|bouygues|virgin|boost|metro|cricket|mint|lyca|lebara|nrj|poste|telecom|us|application|applications|appli|site|version) )mobiles?(?! (?:apps?|applications?|banking|sites?|money))|(?<!ordinateurs? )portables?|(?:cell ?|smart)?phones?|numeros? de portable/,
  ],
  [
    "email",
    6,
    "Adresse e-mail",
    "Email",
    /adress?e?s? (?:de )?(?:courrier electronique|e ?mail|mail|courriel|electronique|de messagerie)s?|messageries? electroniques?|courriels?|electronic mail(?: address(?:es)?)?|e ?mails?(?: address(?:es)?)?|boites? mail|mails?(?! merge)/,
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
    /historiques? (?:de navigation|des? (?:vos |votre |la )?(?:navigation|recherches?|lectures?|consultations?))|(?:browsing|browser|search|web) histor(?:y|ies)/,
  ],
  [
    "location",
    6,
    "Géolocalisation",
    "Location",
    /geolocalisations?|localisations?|coordonnees gps|positions? (?:gps|geographiques?)|gps|geolocations?|(?<!(?:de|en|la|du|votre) )locations?(?: data)?/,
  ],
  [
    "device",
    6,
    "Identifiant d’appareil",
    "Device identifier",
    /identifiants? (?:unique )?(?:publicitaires?(?: de votre appareil)?|(?:d |de l |de votre )(?:appareils?|telephones?(?: mobiles?)?))|advertising (?:device )?ids?|device (?:ids?|identifiers?)|imei/,
  ],
  [
    "messages",
    6,
    "Messages privés",
    "Private messages",
    /messages? priv(?:e|es)|(?:private|direct|personal) messages?|correspondance privee|echanges prives|conversations? privees?|contenus? (?:de |des |du )(?:vos |votre )?(?:communications?|messages?|messagerie|conversations?|echanges?)|(?:your|vos) messages|chat (?:logs?|history|transcripts?|messages)/,
  ],
  [
    "employer",
    6,
    "Employeur",
    "Employer",
    /noms? (?:de l |de votre |de leur |du )employeur|employer names?|employeurs?|employers?/,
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
    /contrats?(?: de travail)?|(?:informations|donnees) contractuelles|contracts?|contractual (?:data|details|information)|(?:lease|rental|tenancy|loan) agreements?|(?:contrat de )?bail/,
  ],
  [
    "workaddress",
    6,
    "Adresse professionnelle",
    "Work address",
    /adresses? de (?:votre |leur |son )?(?:lieu|site) de travail|adresses? (?:professionnelles?|du lieu de travail|du bureau|de travail)|(?:work|business|office|professional) address(?:es)?/,
  ],
  [
    "intimate",
    4,
    "Orientation sexuelle, opinions, origine",
    "Sexual orientation, beliefs, origin",
    /orientations? sexuelles? opinions origine|sexual orientations? beliefs origin|orientations? sexuelles?|vie sexuelle|preferences? (?:sexuelles?|intimes?)|(?:convictions?|croyances?|opinions?|appartenances?) (?:religieuses?|politiques?|philosophiques?|syndicales?)|origines? (?:ethniques?|raciales?)|sexual (?:orientations?|preferences?|fetishes)|(?:religious|political) (?:beliefs?|views?|opinions?|affiliations?)|(?:ethnic|racial) origins?|ethnicit(?:y|ies)|(?:trade )?union (?:affiliations?|memberships?)|affiliations? syndicales?/,
  ],
  [
    "biometric",
    3,
    "Données biométriques",
    "Biometric data",
    /(?:donnees?|gabarits?) biometriques?|empreintes? digitales?|reconnaissance faciale|biometric (?:data|information|identifiers?|templates?)|fingerprints?|face ?prints?|facial recognition(?: data)?/,
  ],
  [
    "family",
    3,
    "Situation familiale",
    "Family information",
    /situations? (?:familiales?|matrimoniales?|maritales?)|composition (?:du foyer|familiale)|ayants? droit|(?:(?:noms?|prenoms?) de (?:vos |l |les )?)?enfants?|personnes? a charge|conjointe?s?|children|child|spouses?|household (?:members|composition)|donnees familiales|family (?:data|information|details|members)|marital status|dependents?|next of kin/,
  ],
  [
    "tax",
    4,
    "Numéro fiscal",
    "Tax number",
    /(?:numeros?|identifiants?) (?:fiscal|fiscaux|de contribuable)|avis d impot(?:s|ition)?|avis d imposition|declarations? (?:de revenus|fiscales?|d impots?)|tax forms?|tax (?:notices?|reference numbers?)|tax(?:payer)? (?:ids?|identification numbers?|numbers?|identifiers?|returns?)|tins?/,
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
