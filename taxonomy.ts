import { synonyms } from "./synonyms.ts";
// Tuple order is stable for presentation only. Persist logic by id, never by index.
export const taxonomyVersion = "4.1.0";
type Definition = [string, string, string, RegExp];
const definitions: Definition[] = [
  [
    "bank",
    "Coordonnées bancaires",
    "Bank details",
    /ribs?|coord(?:onnees?)? bancaires?|releves? (?:de compte |de comptes )?bancaires?|bank (?:account )?statements?|bank or (?:social security|card|credit card) (?:details|information|data)|mandats? de prelevement|(?:donnees?|informations?|references?) bancaires?|(?:numeros? de )?comptes? bancaires?|releves? d identite bancaire|bank(?:ing)? (?:details|accounts?|information|data|records)|account numbers?|routing numbers?|financial (?:account )?(?:information|data|details|accounts?)|(?:donnees|informations) financieres/,
  ],
  ["iban", "IBAN", "IBAN", /ibans?/],
  ["bic", "BIC", "BIC", /bics?|swift(?: codes?)?/],
  [
    "card",
    "Carte ou numéro de carte",
    "Card or card number",
    /(?:numeros? de )?cartes? (?:de (?:credit|debit|paiement)|bancaires?|bleues?)|numeros? de cartes?|(?:credit|debit|payment|bank) cards?|(?:full |complete )?card (?:numbers?|details|data|information)|numeros? (?:complets? )?de (?:la |votre |vos |ma )?cartes?(?: bancaires?)?|cartes? enregistrees?|cb/,
  ],
  // A truncated number cannot pay for anything: it must not trigger a card block.
  [
    "cardpartial",
    "Numéro partiel de carte",
    "Partial card number",
    /(?:(?:4|four|quatre) )?(?:derniers? chiffres?|last (?:4|four)(?: digits?)?|final (?:4|four) digits) (?:de |du |des |of )?(?:(?:votre|vos|la|le|your|the|numero) (?:de )?)*(?:(?:credit |debit |payment |bank )?cards?(?: numbers?)?|cartes?(?: (?:bancaires?|de (?:paiement|credit)))?)|(?:truncated|partial|masked) (?:(?:credit|debit|payment|bank) )?card (?:numbers?|details|data)|numeros? (?:partiels?|tronques?|masques?) de (?:votre |la )?cartes?(?: bancaires?)?|numeros? de cartes?(?: bancaires?)? (?:partiels?|tronques?)|(?:(?:4|quatre) derniers|derniers) chiffres|last (?:4|four)(?: digits)?/,
  ],
  [
    "cvv",
    "Cryptogramme de carte",
    "Card security code",
    /cryptogrammes?(?: visuels?)?|cvv2?|cvc2?|card security codes?|codes? de securite de (?:la )?carte|codes? a (?:3|trois) chiffres|(?:3|three) digits? on the back|(?:3|trois) chiffres (?:figurant |inscrits |situes )?au (?:dos|verso)|(?<=(?:card|expir)[^.]{0,60})security codes?/,
  ],
  [
    "expiry",
    "Date d’expiration",
    "Expiry date",
    /dates? d expiration|dates? de fin de validite|dates? de validite de (?:la )?carte|expir(?:y|ation) dates?/,
  ],
  [
    "income",
    "Revenus",
    "Income",
    /ressources (?:mensuelles?|annuelles?|du foyer)|revenus?|salaires?|remunerations?|income|salar(?:y|ies)|earnings|wages?|compensation (?:information|data|details)/,
  ],
  [
    "password",
    "Mot de passe",
    "Password",
    /(?<!(?:gestionnaires?|coffre) de )mots? de pass(?:e|es)?|mdp|codes? secrets?|passwords?(?! (?:managers?|vaults?))|passcodes?|passphrases?/,
  ],
  [
    "hash",
    "Empreinte de mot de passe",
    "Password hash",
    /(?:empreintes?|hashs?|hachages?) (?:des? |du |de vos |de votre )?mots? de passe|mots? de passe (?:sous forme )?(?:hache[es]*|hashe[es]*)|(?:version|forme|empreintes?) hachee?s?(?: et salee?s?)? (?:de |des |du )(?:votre |vos )?mots? de passe|hash de (?:votre )?password|hashed passwords?|passwords? hashes|empreintes? (?:chiffrees?|cryptographiques?|numeriques?)?[ ,]*(?:\w+[ ,]+)?(?:de |des |du )(?:votre |vos )?mots? de passe|hashed (?:version|copy|form|value)s? of (?:your |the )?passwords?|(?:salted |encrypted )?hash(?:es)? (?:of|for) (?:your |the )?passwords?|hash de mot de passe|password (?:hash(?:es)?|digests?)|hash(?:es)? of (?:your )?passwords?/,
  ],
  [
    "username",
    "Identifiant",
    "Username",
    /identifiants?(?: de connexion| de compte)?(?! (?:fiscal|fiscaux|unique|publicitaires?|(?:d |de l |de votre )(?:appareil|telephone)))|noms? d utilisateur|user ?names?|login(?: ids?| names?)?|user ids?|account ids?|credentials|pseudonymes?/,
  ],
  [
    "session",
    "Session",
    "Session",
    /cookies?(?: de session| d authentification)?|(?:session|authentication|login) cookies?|sessions?(?: (?:actives?|ouvertes?|ids?|identifiers?))?/,
  ],
  [
    "token",
    "Jeton d’accès",
    "Access token",
    /jetons?(?: d acces| de session)?|(?:access |session |authentication |bearer )?tokens?/,
  ],
  [
    "question",
    "Question de récupération",
    "Recovery question",
    /questions? (?:de |de la )?(?:recuperation|securite|secretes?)|(?:security|recovery|secret) questions?/,
  ],
  [
    "name",
    "Nom",
    "Surname or full name",
    /noms?(?! de votre premier)(?: de famille| complets?)?|(?<!in (?:your|our) )(?:last |full |family |sur)?names?/,
  ],
  ["firstname", "Prénom", "First name", /prenoms?|(?:first|given|for) ?names?/],
  [
    "birthdate",
    "Date de naissance",
    "Date of birth",
    /dates? de naissance|dates?(?= et (?:le )?lieu de naissance)|dates?(?= and place of birth)|dates? of birth|birth ?dates?|dob|birthdays?/,
  ],
  [
    "birthplace",
    "Lieu de naissance",
    "Place of birth",
    /(?:lieu[x]?|villes?|communes?) de naissance|(?:places?|cit(?:y|ies)) of birth|birth ?places?/,
  ],
  [
    "address",
    "Adresse postale",
    "Postal address",
    /(?<!(?:ete|est|sont|avons|ont|a|sera|seront|etre|avait) )adresses?(?: (?:postales?|personnelles?|physiques?|de domicile|de livraison|de facturation))?|(?:postal |mailing |home |physical |street |shipping |residential |billing )?address(?:es)?|domicile/,
  ],
  [
    "nationality",
    "Nationalité",
    "Nationality",
    /nationalites?|nationalit(?:y|ies)|citizenship/,
  ],
  [
    "idcard",
    "Carte d’identité",
    "Identity card",
    /(?:numeros? de )?cartes? (?:nationales? )?d identite|cni|(?:national )?(?:identity|id) cards?|(?:government|state) (?:issued )?(?:ids?|identification)(?: (?:cards?|numbers?))?|(?:id|identity) documents?/,
  ],
  ["passport", "Passeport", "Passport", /passe?ports?/],
  [
    "licence",
    "Permis de conduire",
    "Driving licence",
    /permis de conduire|driv(?:ing|er s|ers|er) licen[cs]es?/,
  ],
  [
    "proof",
    "Justificatif de domicile",
    "Proof of address",
    /(?:justificatifs?|preuves?|attestations?) de domicile|proof of (?:address|residence)|utility bills?|factures? d (?:electricite|energie|eau)|electricity bills?/,
  ],
  ["signature", "Signature", "Signature", /signatures?/],
  [
    "identity",
    "Identité",
    "Identity",
    /(?:donnees|documents?|pieces?) d identite|(?<!(?:usurpation|vol|usurper|confirmer|verifier|justifier) (?:de |d )?(?:votre |l )?)identites?(?! (?:de |du )(?:votre |l )?(?:employeur|prestataire|fournisseur))|(?<!(?:confirm|verify|prove) your )identity(?! (?:theft|fraud|protection|monitoring))(?: documents?| records?)?|etat civil/,
  ],
  [
    "ssn",
    "Numéro de sécurité sociale",
    "Social security number",
    /nirs?|(?:n|no|num|numeros?)(?: de)? secu|national insurance(?: numbers?)?|ninos?|ssns?|(?:numeros? de )?securite sociale|soc(?:ial)? (?:sec|security|insurance)(?: numbers?)?|numeros? d assurance sociale/,
  ],
  [
    "health",
    "Données médicales",
    "Health records",
    /(?:medical|health) conditions?|certificats? medicaux|medical (?:notes?|certificates?|reports?|results?|details)|pathologies?|motifs? (?:medical|medicaux|de consultation)|analyses? medicales?|fiches? (?:sanitaires?|de soins|medicales?)|(?:votre|vos) traitements?|soins en cours|notes? (?:about|on) your treatment|treatments?|traitements? medicaux|allergies|comptes? rendus? de consultation|documents? medicaux|(?:treatment|clinical|patient|diagnostic) (?:information|data|details|records?|notes?)|(?:lab(?:oratory)?|test) results?|examens? (?:biologiques?|medicaux)|informations? (?:medicales?|cliniques?|de sante)|comptes? rendus? (?:medicaux|medical|d hospitalisation)|resultats? (?:d examens?|medicaux|d analyses?)|questionnaires? medicaux|dossiers? medicaux|dossier medical|sante|donnees? medicales?|antecedents medicaux|medical history|health(?:care)?(?: records?| information| data)?|medical (?:files?|records?|history|data|information)|diagnos(?:is|es)|diagnostics? (?:medicaux|medical)|(?:vos|votre|les) diagnostics?/,
  ],
  ["prescription", "Ordonnance", "Prescription", /ordonnances?|prescriptions?/],
  [
    "insurance",
    "Assurance maladie",
    "Health insurance",
    /(?:numeros? de )?cartes? vitales?|(?:provincial )?health card(?: numbers?)?|nhs numbers?|carte europeenne|assurances? maladie|health insurance|medicare(?: numbers?)?|medicaid(?: numbers?)?|cartes? vitales?|medical insurance/,
  ],
  [
    "mutual",
    "Mutuelle",
    "Supplementary insurance",
    /mutuelles?|complementaires? sante|(?:supplementary|supplemental|private|complementary) (?:health )?insurance/,
  ],
  [
    "phone",
    "Téléphone",
    "Phone",
    /telefones?|(?:numeros? de )?tel|fone(?: numbers?)?|telephones?(?: portables?| mobiles?)?|(?<!(?:t|free|sfr|orange|bouygues|virgin|boost|metro|cricket|mint|lyca|lebara|nrj|poste|telecom|us|application|applications|appli|site|version) )mobiles?(?! (?:apps?|applications?|banking|sites?|money))|(?<!ordinateurs? )portables?|(?:cell ?|smart)?phones?|numeros? de portable/,
  ],
  [
    "email",
    "Adresse e-mail",
    "Email",
    /adress?e?s? (?:de )?(?:courrier electronique|e ?mail|mail|courriel|electronique|de messagerie)s?|messageries? electroniques?|courriels?|electronic mail(?: address(?:es)?)?|e ?mails?(?: address(?:es)?)?|boites? mail|mails?(?! merge)/,
  ],
  [
    "ip",
    "Adresse IP",
    "IP address",
    /adresses? ip(?:v[46])?|ips?(?:v[46])?(?: address(?:es)?)?/,
  ],
  [
    "history",
    "Historique de navigation",
    "Browsing history",
    /historiques? (?:de navigation|des? (?:vos |votre |la )?(?:navigation|recherches?|lectures?|consultations?))|(?:browsing|browser|search|web) histor(?:y|ies)/,
  ],
  [
    "location",
    "Géolocalisation",
    "Location",
    /geolocalisations?|localisations?|coordonnees gps|positions? (?:gps|geographiques?)|gps|geolocations?|(?<!(?:de|en|la|du|votre) )locations?(?: data)?/,
  ],
  [
    "device",
    "Identifiant d’appareil",
    "Device identifier",
    /identifiants? (?:unique )?(?:publicitaires?(?: de votre appareil)?|(?:d |de l |de votre )(?:appareils?|telephones?(?: mobiles?)?))|advertising (?:device )?ids?|device (?:ids?|identifiers?)|imei/,
  ],
  [
    "messages",
    "Messages privés",
    "Private messages",
    /messages? priv(?:e|es)|(?:private|direct|personal) messages?|correspondance privee|echanges prives|conversations? privees?|contenus? (?:de |des |du )(?:vos |votre )?(?:communications?|messages?|messagerie|conversations?|echanges?)|(?:your|vos) messages|chat (?:logs?|history|transcripts?|messages)/,
  ],
  [
    "employer",
    "Employeur",
    "Employer",
    /noms? (?:de l |de votre |de leur |du )employeur|employer names?|employeurs?|employers?/,
  ],
  [
    "payslip",
    "Bulletin de salaire",
    "Payslip",
    /(?:bulletins?|fiches?) de (?:salaire|paie|paye)|pay ?slips?|pay ?stubs?/,
  ],
  [
    "contract",
    "Informations contractuelles",
    "Contract information",
    /policy numbers?|numeros? de (?:contrat|police)|contrats?(?: de travail)?|(?:informations|donnees) contractuelles|contracts?|contractual (?:data|details|information)|(?:lease|rental|tenancy|loan) agreements?|(?:contrat de )?bail/,
  ],
  [
    "workaddress",
    "Adresse professionnelle",
    "Work address",
    /adresses? de (?:votre |leur |son )?(?:lieu|site) de travail|adresses? (?:professionnelles?|du lieu de travail|du bureau|de travail)|(?:work|business|office|professional) address(?:es)?/,
  ],
  [
    "intimate",
    "Orientation sexuelle, opinions, origine",
    "Sexual orientation, beliefs, origin",
    /orientations? sexuelles? opinions origine|sexual orientations? beliefs origin|orientations? sexuelles?|vie sexuelle|preferences? (?:sexuelles?|intimes?)|(?:convictions?|croyances?|opinions?|appartenances?) (?:religieuses?|politiques?|philosophiques?|syndicales?)|origines? (?:ethniques?|raciales?)|sexual (?:orientations?|preferences?|fetishes)|(?:religious|political) (?:beliefs?|views?|opinions?|affiliations?)|(?:ethnic|racial) origins?|ethnicit(?:y|ies)|(?:trade )?union (?:affiliations?|memberships?)|affiliations? syndicales?/,
  ],
  [
    "biometric",
    "Données biométriques",
    "Biometric data",
    /(?:donnees?|gabarits?) biometriques?|empreintes? digitales?|reconnaissance faciale|biometric (?:data|information|identifiers?|templates?)|fingerprints?|face ?prints?|facial recognition(?: data)?/,
  ],
  [
    "family",
    "Situation familiale",
    "Family information",
    /situations? (?:familiales?|matrimoniales?|maritales?)|composition (?:du foyer|familiale)|ayants? droit|(?:(?:noms?|prenoms?) de (?:vos |l |les )?)?enfants?|personnes? a charge|conjointe?s?|children|child|spouses?|household (?:members|composition)|donnees familiales|family (?:data|information|details|members)|marital status|dependents?|next of kin/,
  ],
  [
    "tax",
    "Numéro fiscal",
    "Tax number",
    /(?:numeros?|identifiants?) (?:fiscal|fiscaux|de contribuable)|avis d impot(?:s|ition)?|avis d imposition|declarations? (?:de revenus|fiscales?|d impots?)|tax forms?|tax (?:notices?|reference numbers?)|tax(?:payer)? (?:ids?|identification numbers?|numbers?|identifiers?|returns?)|tins?/,
  ],
  // Sign-in secrets. Each calls for a different action: see remediation.ts.
  [
    "otp",
    "Code à usage unique",
    "One-time code",
    /codes? (?:sms|otp|2fa|mfa)|codes? (?:recus?|envoyes?|transmis) (?:par|sur) (?:votre )?(?:sms|e ?mail|telephone|mobile)|codes? (?:sent|received) (?:by|via|to your) (?:sms|text(?: message)?|e ?mail|phone)|otps?|codes? (?:a usage unique|uniques?|temporaires?|de (?:verification|validation|confirmation|connexion)|d authentification)(?: (?:recus?|envoyes?|transmis) par (?:sms|e ?mail|telephone))?|mots? de passe a usage unique|(?:one time|single use) (?:codes?|passwords?|passcodes?|pins?)|(?:sms|text message|verification|login|sign in|2fa|mfa|two factor|security verification|authentication) codes?/,
  ],
  [
    "totp",
    "Secret de double authentification",
    "Two-factor secret",
    /(?:secrets?|cles?|graines?|seeds?) (?:de |d |des |du |pour )?(?:l |la |votre |vos )?(?:application d |applications d )?(?:totp|otp|mfa|2fa|double authentification|authentification (?:multifacteur|a (?:deux|2) facteurs|forte)|authentification)|(?:totp|otp|mfa|2fa|two factor|multi factor|authenticator)(?: authentication)?(?: app)? (?:secrets?|seeds?|keys?|shared secrets?|enrol?lment (?:data|qr codes?))|(?:secret|seed)s? (?:for|of|used by) (?:your |the )?(?:totp|2fa|mfa|two factor authentication|authenticator(?: app)?)|totp|qr codes? (?:d activation|d enrolement) (?:mfa|2fa|totp)/,
  ],
  [
    "recovery",
    "Codes de récupération",
    "Recovery codes",
    /codes? de (?:recuperation|secours|sauvegarde)|(?:recovery|backup|scratch|emergency access) (?:codes?|keys?)|cles? de (?:recuperation|secours)/,
  ],
  [
    "passkey",
    "Passkey ou clé de sécurité",
    "Passkey or security key",
    /pass ?keys?|cles? (?:d acces|de securite) (?:fido2?|webauthn|physiques?|numeriques?|usb)|(?:fido2?|webauthn|hardware security|physical security) (?:keys?|credentials?)|cles? (?:fido2?|webauthn)|yubikeys?/,
  ],
  [
    "privatekey",
    "Clé privée",
    "Private key",
    /cles? privees?(?: (?:ssh|pgp|gpg|rsa|tls|de chiffrement|de signature))?|private (?:(?:ssh|pgp|gpg|rsa|tls|signing|encryption) )?keys?|cles? (?:ssh|pgp|gpg)|(?:ssh|pgp|gpg|signing|encryption) keys?|cles? de (?:chiffrement|signature)/,
  ],
  [
    "apikey",
    "Clé d’API",
    "API key",
    /cles? (?:d )?api|cles? d authentification|api (?:keys?|secrets?|credentials)|secrets? (?:d api|client oauth|oauth)|(?:oauth )?client secrets?|authentication keys?/,
  ],
  [
    "refresh",
    "Jeton de rafraîchissement",
    "Refresh token",
    /jetons? (?:de |d )?(?:rafraichissement|actualisation|renouvellement)|refresh tokens?|tokens? de rafraichissement/,
  ],
  [
    "pin",
    "Code PIN",
    "PIN",
    /codes? pins?|pin codes?|(?:card |bank |sim |atm )?pins?|codes? (?:confidentiels?|secrets?) de (?:la |votre |vos )?cartes?(?: bancaires?)?|codes? confidentiels?/,
  ],
  // Money
  [
    "transactions",
    "Opérations bancaires",
    "Bank transactions",
    /(?:historiques? (?:de |des |de vos )?)?(?:transactions?|operations?) (?:bancaires?|financieres?|de carte)|historiques? (?:de |des |de vos )(?:transactions?|paiements?|virements?)|(?:bank|financial|card|payment) transactions?|(?:transaction|payment) (?:histor(?:y|ies)|records?|details)|transactions? data/,
  ],
  [
    "balance",
    "Solde de compte",
    "Account balance",
    /soldes? (?:de |du |des |d )?(?:votre |vos |mes |ses )?(?:comptes?|bancaires?|livrets?)|soldes? bancaires?|(?:account|bank|card) balances?/,
  ],
  [
    "loan",
    "Crédit ou prêt",
    "Loan",
    /(?:dossiers?|demandes?|offres?|informations?|contrats?) de (?:credits?|prets?)|(?:prets?|credits?) (?:immobiliers?|a la consommation|etudiants?|personnels?)|credits? immobiliers?|(?:mortgage|loan|credit) (?:applications?|files?|details|information|numbers?|records?)|mortgages?|student loans?|loans?|credits? ou prets?/,
  ],
  [
    "creditscore",
    "Score ou rapport de crédit",
    "Credit score or report",
    /(?:scores?|notes?|rapports?|cotes?) de credit|credit (?:scores?|ratings?|histor(?:y|ies))|consumer reports?|inscriptions? (?:au )?ficp/,
  ],
  [
    "savings",
    "Produits d’épargne",
    "Savings accounts",
    /(?:comptes?|contrats?|produits?) d epargne|epargne salariale|plans? d epargne(?: \w+)?|assurances? vies?|placements?(?: financiers?)|comptes? titres|portefeuilles? (?:d actions|boursiers?|titres)|savings accounts?|(?:investment|brokerage|retirement|pension|401 ?k) (?:accounts?|details|plans?|information|portfolios?)|life insurance/,
  ],
  [
    "wallet",
    "Portefeuille crypto ou phrase secrète",
    "Crypto wallet or seed phrase",
    /(?:portefeuilles?|adresses?) (?:de )?(?:crypto\w*|bitcoins?|numeriques?)|phrases? (?:de recuperation|mnemoniques?|seed)|(?:crypto\w*|bitcoin|digital) wallets?(?: addresses| address)?|wallet (?:address(?:es)?|keys?)|(?:seed|mnemonic|recovery) phrases?/,
  ],
  [
    "invoice",
    "Factures",
    "Invoices",
    /factures?(?! d (?:electricite|energie|eau))|invoices?|billing (?:statements?|records?|histor(?:y|ies))|receipts?/,
  ],
  [
    "benefits",
    "Prestations sociales",
    "Social benefits",
    /allocations? (?:familiales?|chomage|logement|de chomage)|prestations? (?:sociales?|familiales?)|aides? sociales?|numeros? (?:d )?allocataires?|dossiers? (?:caf|d allocataire)|(?:social|welfare|unemployment|housing|disability|state) benefits?|benefits? (?:claims?|information|records?|enrol?lment information|elections)/,
  ],
  // Identity
  [
    "gender",
    "Sexe ou civilité",
    "Gender or title",
    /civilites?|genres?|(?:votre |le )?sexe|gender(?: identity)?|(?:your )?sex|titles?(?= (?:and|,|first|last|full)| mr| ms)/,
  ],
  [
    "photo",
    "Photo",
    "Photo",
    /photos?(?:graphies?)?(?: d identite| de profil)?|photographs?|(?:profile |passport |id )?pictures?|selfies?|head ?shots?/,
  ],
  [
    "residence",
    "Titre de séjour ou visa",
    "Residence permit or visa",
    /(?:titres?|cartes?|permis) de (?:sejour|resident)|(?:numeros? )?(?:d )?etrangers? numero|visas?(?! (?:cards?|credit|debit|electron|infinite|premier|platinum|gold|numbers?|details))|residen(?:ce|cy) permits?|immigration (?:status|documents?|records?|information)|(?:alien|foreigner) registration (?:numbers?|cards?)|green cards?|work permits?/,
  ],
  [
    "birthcert",
    "Acte de naissance ou de mariage",
    "Birth or marriage certificate",
    /(?:actes?|extraits?|certificats?) (?:d actes? )?de (?:naissance|mariage|deces)|livrets? de famille|(?:birth|marriage|death) certificates?/,
  ],
  [
    "vehicle",
    "Véhicule ou immatriculation",
    "Vehicle or number plate",
    /(?:plaques?|numeros?) d immatriculation|cartes? grises?|certificats? d immatriculation|immatriculations?|(?:license|licence|number|registration) plates?(?: numbers?)?|vehicle (?:registrations?|identification numbers?|information|details)|vins?/,
  ],
  // Contacts
  [
    "contacts",
    "Carnet d’adresses",
    "Address book",
    /carnets? d adresses|(?:listes? (?:de |des |de vos )|vos |repertoire (?:de |des |de vos )?)contacts|repertoires? telephoniques?|address books?|contacts? lists?|(?:your |phone |synced )contacts/,
  ],
  [
    "social",
    "Comptes de réseaux sociaux",
    "Social media account",
    /(?:comptes?|profils?|identifiants?|pseudos?) (?:de |sur les |des )?reseaux sociaux|reseaux sociaux|(?:comptes?|profils?) (?:facebook|instagram|linkedin|twitter|tiktok|snapchat)|social (?:media|network) (?:accounts?|profiles?|handles?|links?)|(?:facebook|instagram|linkedin|twitter|tiktok|snapchat) (?:accounts?|profiles?|handles?|ids?)/,
  ],
  [
    "emergency",
    "Contact d’urgence",
    "Emergency contact",
    /(?:personnes?|contacts?) (?:a (?:contacter|prevenir)|d urgence)(?: en cas d urgence)?|emergency contacts?(?: (?:details|information|names?|numbers?))?/,
  ],
  // Health
  [
    "genetic",
    "Données génétiques",
    "Genetic data",
    /(?:donnees?|tests?|analyses?|profils?) (?:genetiques?|adn)|adn|genetic (?:data|information|tests?|profiles?|results)|dna(?: (?:data|profiles?|results|samples?))?|genom(?:e|es|ic data)/,
  ],
  [
    "disability",
    "Handicap ou invalidité",
    "Disability",
    /handicaps?|invalidites?|rqth|dossiers? mdph|(?:reconnaissance|statut|situation) de (?:travailleur )?handicape?\w*|disabilit(?:y|ies)(?: (?:status|information|records?))?|accommodation requests?/,
  ],
  [
    "appointments",
    "Rendez-vous médicaux",
    "Medical appointments",
    /(?:dates? |historiques? )?(?:de |des |de vos |vos |votre )?(?:rendez vous|rdv|consultations?) (?:medical|medicaux|medicales?)|dates? (?:de |des |de vos )?(?:consultations?|rendez vous|soins|visites?|sejours?|hospitalisations?)|(?:medical |doctor s |clinic )?appointments?(?: (?:dates?|details|histor(?:y|ies)|times?))?|dates? of (?:service|treatment|visits?|admission)|(?:admission|discharge|service) dates?/,
  ],
  // Work and studies
  [
    "jobtitle",
    "Fonction professionnelle",
    "Job title",
    /(?:intitules? (?:de |du )(?:votre )?)?postes? (?:occupes?|de travail)|intitules? (?:de |du )(?:votre )?poste|fonctions? (?:professionnelles?|occupees?)|professions?|metiers?|job titles?|occupations?|(?:job|professional) (?:roles?|positions?)|employment (?:details|information|histor(?:y|ies)|records?|status|data)/,
  ],
  [
    "employeeid",
    "Matricule salarié",
    "Employee number",
    /(?:numeros? de )?matricules?(?! nationa)(?: (?:de |du )?(?:salarie|agent|paie|employe)\w*)?|numeros? (?:de |d )(?:salaries?|agents?|employes?)|(?:employee|staff|personnel|payroll) (?:ids?|numbers?|identification numbers?|identifiers?)/,
  ],
  [
    "evaluation",
    "Évaluation ou dossier du personnel",
    "Performance or personnel file",
    /evaluations? (?:annuelles?|professionnelles?|de performance)|entretiens? (?:annuels?|professionnels?|d evaluation)|dossiers? (?:du |de )personnel|(?:avertissements|sanctions?|procedures?) disciplinaires?|performance (?:reviews?|evaluations?|appraisals?)|(?:personnel|hr|human resources) (?:files?|records?)|disciplinary (?:records?|files?|actions?)/,
  ],
  [
    "cv",
    "CV ou candidature",
    "CV or job application",
    /cvs?|curriculums?(?: vitae)?|(?:dossiers? de |lettres? de )?(?:candidatures?|motivation)|resumes?(?! (?:operations?|service|normal|using|of))|(?:job|employment) applications?(?: (?:forms?|data))?|cover letters?/,
  ],
  [
    "absences",
    "Congés et absences",
    "Leave and absence",
    /arrets? (?:de travail|maladies?)|conges?(?: (?:payes?|maladie|parental|maternite))?|absences?|(?:sick|medical|parental|maternity|annual) leaves?|(?:leave|absence|attendance) records?|sick notes?/,
  ],
  [
    "student",
    "Dossier scolaire ou numéro étudiant",
    "Student record or number",
    /numeros? (?:d )?(?:etudiants?|ine|eleves?)|(?:dossiers?|informations?|donnees) (?:scolaires?|etudiant\w*|universitaires?|d inscription scolaire)|cartes? (?:d )?etudiants?|student (?:ids?|numbers?|records?|files?|identification numbers?|information)|(?:education|school|enrol?lment) records?/,
  ],
  [
    "grades",
    "Notes et résultats scolaires",
    "Grades",
    /bulletins? scolaires?|(?:notes?|resultats?|releves? de notes) (?:scolaires?|d examens? scolaires?|universitaires?|obtenues?)|releves? de notes|(?:exam|academic|school) (?:grades?|results?|transcripts?|marks?)|grades?|academic transcripts?/,
  ],
  // Technical
  ["mac", "Adresse MAC", "MAC address", /adresses? mac|mac address(?:es)?/],
  [
    "software",
    "Type de navigateur",
    "Browser type",
    /(?:types?|versions?) (?:de |du |d )(?:votre )?(?:navigateurs?|appareils?|terminal|systemes?(?: d exploitation)?)|agents? utilisateurs?|user agents?(?: strings?)?|(?:browser|device|operating system) (?:types?|versions?|models?|details|information|fingerprints?)|modeles? (?:de |d )(?:votre )?(?:telephone|appareil)/,
  ],
  [
    "logs",
    "Journaux de connexion",
    "Sign-in logs",
    /(?:journaux|historiques?|logs?|dates?) de (?:vos |votre )?(?:derniere )?connexions?|(?:login|access|activity|connection|sign in|server) (?:logs?|histor(?:y|ies)|timestamps?|records?)|last login(?: dates?)?|usage logs?/,
  ],
  // Habits
  [
    "purchases",
    "Achats et commandes",
    "Purchase history",
    /(?:historiques? (?:de |des |d |de vos ))?(?:vos |votre )?(?:commandes?|achats?)(?: (?:passees?|effectues?|en ligne|recentes?))?|details? (?:de |des |de vos )?commandes?|(?:purchase|order|shopping) (?:histor(?:y|ies)|details|records?|information|numbers?)|(?:your |past |recent |previous )(?:orders|purchases)/,
  ],
  [
    "preferences",
    "Préférences et centres d’intérêt",
    "Preferences and interests",
    /centres? d interets?|preferences? (?:d achats?|de lecture|alimentaires?|marketing|de communication|clients?|publicitaires?)|(?:marketing|communication|dietary|shopping|advertising|customer) preferences?|(?:your |personal )?interests(?= and| or|$)|hobbies|habitudes? de (?:consommation|vie|lecture|visionnage)/,
  ],
  [
    "calls",
    "Relevés d’appels",
    "Call records",
    /(?:historiques?|releves?|journaux|details?) (?:de |des |d |de vos )?(?:appels?|communications? telephoniques?)|donnees? de trafic|fadettes?|numeros? (?:appeles|composes)|call (?:logs?|records?|histor(?:y|ies)|detail records?)|phone records?|text message (?:logs?|records?)/,
  ],
  [
    "travel",
    "Réservations de voyage",
    "Travel bookings",
    /(?:reservations?|itineraires?|dates?|informations?|historiques?|details?) (?:de |des |d |de vos )?(?:voyages?|vols?|sejours? hoteliers?|trajets?|hotels?)|(?:dossiers? de |vos |numeros? de |historiques? de )reservations?|trajets? (?:effectues?|quotidiens?)|(?:travel|flight|hotel|trip) (?:details|itinerar(?:y|ies)|histor(?:y|ies)|bookings?|reservations?|information|dates|plans?)|booking (?:details|references?|histor(?:y|ies)|information|numbers?)|itinerar(?:y|ies)|frequent flyer numbers?/,
  ],
  // Body and voice
  [
    "recordings",
    "Enregistrements audio ou vidéo",
    "Audio or video recordings",
    /enregistrements? (?:audios?|videos?|vocaux|vocal|telephoniques?|d appels?|de vos appels?|de (?:la )?video ?surveillance)|(?:images?|videos?) (?:de |des )?(?:video ?(?:surveillance|protection)|cameras?)|videosurveillance|messages? vocaux|(?:audio|video|voice|call|screen) recordings?|cctv(?: (?:footage|images))?|voice ?mails?|camera footage/,
  ],
  // Customer relations
  [
    "customerid",
    "Numéro client ou d’adhérent",
    "Customer or member number",
    /(?:numeros?|references?|codes?|identifiants?) (?:de |d )?(?:votre )?(?:clients?|adherents?|abonnes?|abonnements?|membres?|dossiers? clients?|assures?|licencies?)|(?:customer|client|member|membership|subscriber) (?:ids?|numbers?|references?|identifiers?|identification numbers?)|(?:membership|account) reference numbers?/,
  ],
  [
    "loyalty",
    "Carte de fidélité",
    "Loyalty programme",
    /(?:cartes?|points?|programmes?|numeros?|comptes?|soldes? de points?) (?:de )?fidelite|(?:loyalty|rewards?) (?:cards?|programs?|programmes?|points?|numbers?|accounts?|status|membership)/,
  ],
  [
    "support",
    "Échanges avec le service client",
    "Support requests",
    /(?:echanges?|conversations?|historiques?|demandes?|tickets?) (?:avec |aupres de |de |d |du |au )?(?:le |notre |votre )?(?:service (?:clients?|apres vente)|support|assistance|sav)|tickets? (?:de |d )?(?:support|assistance)|(?:customer )?(?:support|service) (?:tickets?|requests?|cases?|histor(?:y|ies)|messages?|interactions?|conversations?|correspondence)|reclamations?/,
  ],
  [
    "claim",
    "Sinistres et dossiers d’assurance",
    "Insurance claims",
    /(?:dossiers? |declarations? |numeros? )?(?:de |des )?sinistres?|contrats? d assurance(?! vie| maladie)|(?:health |medical |insurance )?claims? (?:information|data|numbers?|histor(?:y|ies)|files?|details|records?)|insurance (?:claims?|polic(?:y|ies)(?: numbers?)?)/,
  ],
  // Justice
  [
    "judicial",
    "Données judiciaires",
    "Criminal or court records",
    /casiers? judiciaires?|(?:dossiers?|donnees?|antecedents?|procedures?|decisions?) (?:judiciaires?|penal\w*|penaux)|condamnations?(?: penales?)?|(?:criminal|court|arrest|police) (?:records?|files?|histor(?:y|ies)|background)|criminal convictions?|background checks?/,
  ],
];
/** Families, in display order. Every category belongs to exactly one. */
export const families: readonly [fr: string, en: string, ids: string][] = [
  [
    "Banque et revenus",
    "Banking and income",
    "iban bank bic card cardpartial cvv expiry pin transactions balance income loan creditscore savings wallet invoice benefits",
  ],
  [
    "Mots de passe et accès",
    "Passwords and access",
    "password hash username otp totp recovery passkey session token refresh question privatekey apikey",
  ],
  [
    "Identité",
    "Identity",
    "name firstname birthdate birthplace nationality gender photo signature identity",
  ],
  [
    "Documents administratifs",
    "Official documents",
    "idcard passport licence residence proof ssn tax birthcert vehicle judicial",
  ],
  [
    "Coordonnées",
    "Contact details",
    "email phone address contacts social emergency",
  ],
  [
    "Santé",
    "Health",
    "health prescription insurance mutual genetic disability appointments",
  ],
  ["Famille", "Family", "family"],
  [
    "Travail et études",
    "Work and studies",
    "employer payslip contract workaddress jobtitle employeeid evaluation cv absences student grades",
  ],
  ["Technique", "Technical", "ip device mac software logs"],
  ["Localisation et déplacements", "Location and travel", "location travel"],
  [
    "Habitudes et échanges",
    "Habits and messages",
    "history messages calls purchases preferences",
  ],
  [
    "Biométrie et vie intime",
    "Biometrics and private life",
    "biometric recordings intimate",
  ],
  ["Relation client", "Customer relations", "customerid loyalty support claim"],
];
const groupOf = new Map(
  families.flatMap(([, , ids], i) => ids.split(" ").map((id) => [id, i])),
);
export const taxonomy = definitions.map(([id, fr, en]) => ({
  id,
  group: groupOf.get(id)!,
  fr,
  en,
}));
// Prefer longer phrases at a given offset
// to prevent generic 'address' from masking 'email address' or 'IP address'.
const sources = definitions.map(([id, , , pattern], index) => ({
  pattern: new RegExp(
    "\\b(?:" +
      (synonyms[id] ? synonyms[id] + "|" : "") +
      pattern.source +
      ")\\b",
    "g",
  ),
  index,
}));
type Mention = { index: number; start: number; end: number };
// Most lines name nothing, and hostile text is thousands of tiny ones: one
// question for all categories first, then remember the latest answers.
const any = new RegExp(sources.map((s) => s.pattern.source).join("|"));
const recent = new Map<string, Mention[]>();
/** Nothing of the notice stays in memory once it has been read. */
export const forget = () => recent.clear();
export function mentions(text: string): Mention[] {
  const known = recent.get(text);
  if (known) return known;
  const found =
    /[a-z]{2}/.test(text) && (text.length > 200 || any.test(text))
      ? search(text)
      : [];
  if (recent.size > 400) recent.clear();
  recent.set(text, found);
  return found;
}
function search(text: string): Mention[] {
  const candidates: Mention[] = [];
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
