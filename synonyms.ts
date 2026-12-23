/**
 * Extra wordings per category, tried before the main pattern in taxonomy.ts.
 * Words that are ambiguous alone are only listed after a possessive.
 */
const your = "(?:votre|vos|your|child s|leur|their) ";
export const synonyms: Record<string, string> = {
  bank: "compte courant|checking account|current account|sort codes?",
  card: `${your}(?:carte|card|cartes|cards)(?! (?:pins?|vitale|d |de |grise|fidelite|loyalty))|pan complet|numero complet de (?:la )?carte`,
  cvv: "codes? de securite au (?:dos|verso)|(?:trois|3) (?:derniers )?chiffres (?:au (?:dos|verso)|du dos)|(?:three|3) digit (?:security )?codes?|codes? on the back|card verification (?:codes?|values?|numbers?)|security codes? (?:of|on) (?:the|your) card",
  hash: "hashed (?:form|versions?)|versions? hachees?|forme hachee|hashes",
  question:
    "memorable (?:answers?|words?|information)|(?:reponses?|questions?) (?:secretes?|de securite|personnelles)|secret (?:answers?|questions?)|mother s maiden name|nom de jeune fille de (?:votre|la) mere",
  birthdate:
    "date et (?:de votre |votre |le )?lieu de naissance|jour de naissance|birthdays?|birth dates?|born on",
  licence: `(?:photocopies?|copies?|scans?|numeros?) (?:de |du )?(?:votre |le )?permis|${your}permis(?! de (?:sejour|construire|travail))|driver s licen[cs]e(?: numbers?)?|driver licen[cs]e(?: numbers?)?`,
  identity:
    "documents? d identite|identity documents?|papiers d identite|proof of identity|pieces? justificatives? d identite",
  proof:
    "quittances?(?: de loyer)?|utility bills?|rent receipts?|tenancy agreements?|baux?|contrat de location|proof of (?:residence|address)",
  health:
    "diagnos(?:is|es|tics?)|medical (?:notes?|files?|history|conditions?)|(?:notes?|dossiers?|antecedents|historique) (?:medicales?|medicaux|cliniques?)|comptes? rendus? (?:medica(?:l|ux)|de consultation|d hospitalisation)|allerg(?:y|ies)|vaccin(?:ation)?s?(?: records?)?|radiographies?|x rays?|groupe sanguin|blood (?:type|group)|test results|laboratory results|resultats? d(?:e laboratoire| analyses?)|treatments? details",
  prescription:
    "medication (?:scripts?|lists?|records?)|(?:list of )?(?:drugs|medicines?|medications?) (?:prescribed|you (?:take|were prescribed))|(?:liste (?:de |des )?)?(?:vos )?(?:traitements|medicaments)(?: prescrits)?|repeat prescriptions?",
  insurance:
    "(?:health|medical) (?:plan|insurance|cover)(?: (?:numbers?|ids?|details))?|insurer (?:membership|member) (?:numbers?|ids?)|numeros? d assure(?: social)?|medicaid(?: numbers?| ids?)?",
  mutual:
    "(?:top up|supplementary|complementary) (?:health )?(?:insurer|insurance|cover|plan)|(?:assurance )?complementaire(?: sante)?|dental plan",
  history:
    "(?:pages?|sites?|web ?sites?) (?:that )?(?:you|vous|que vous) (?:avez |have )?(?:browsed|visited|viewed|visites?|consultes?|consultees?)|pages? (?:consultees?|visitees?|viewed|visited)|(?:web|search|viewing|browser) history|historique (?:de (?:recherche|visionnage|consultation)|web)|recherches effectuees",
  location: `whereabouts|${your}(?:position|deplacements|trajets|itineraires|parcours|routes|journeys|movements)(?: gps)?|(?:traces?|trajets?|donnees|positions?|tracks?|traces) gps|gps (?:data|tracks?|positions?|coordinates|history)|(?:real time|live) (?:location|position)|(?:trip|ride|journey) (?:history|records?|data)|lieux (?:frequentes|visites)|itineraires`,
  device:
    "push (?:notifications? )?tokens?|jetons? (?:de |d )?(?:notifications? )?push|jetons? de notifications?|identifiants? (?:unique )?(?:du |de (?:votre |l )?|publicitaire|d )(?:terminal|appareil|telephone|televiseur|tele|montre|mobile|publicite)|identifiants? publicitaires?|(?:advertising|device|hardware|installation) (?:ids?|identifiers?)|identifiers? of your (?:television|tv|tablet|phone|device|watch|computer)|imei|serial numbers?|numeros? de serie|idfa",
  messages:
    "messages? vocaux|messagerie vocale|voicemails?|voice messages?|(?:text|private|direct|chat) messages?|sms (?:echanges|envoyes|content)|contenu (?:de |des )(?:vos )?(?:messages|sms|courriels|e ?mails)|content of your (?:messages|e ?mails)|chats?|conversations? privees?|private conversations?|correspondances?",
  employer:
    "nom de (?:votre |l )?employeur|employer(?: s)?(?: names?)?|name of (?:your|the) (?:employer|company)|entreprise qui vous emploie",
  payslip:
    "salary (?:slips?|statements?)|pay (?:slips?|stubs?|statements?)|bulletins? de (?:paie|paye|salaire)|fiches? de (?:paie|paye|salaire)|w ?2(?: forms?)?|p60s?",
  income:
    "salary|wages|remuneration|revenus?|earnings|other income|taux horaire",
  workaddress:
    "adresses? (?:du|de votre|de vos) (?:bureau|bureaux|lieu de travail|travail)|(?:address of (?:the|your) )?office(?: address(?:es)?)?(?= where you work)|address of the office where you work|(?:office|work|business|workplace) address(?:es)?|lieu de travail|place of work",
  biometric:
    "faceprints?|face ?(?:prints?|scans?|templates?)|facial (?:templates?|recognition data|images? templates?|geometry)|(?:gabarits?|empreintes?) (?:facia(?:l|ux|les?)|digita(?:l|ux|les?)|vocales?)|gabarits?|iris(?: (?:templates?|scans?))?|(?:voice|palm|retina) ?(?:prints?|scans?)|fingerprints?(?: templates?)?|reconnaissance faciale",
  family:
    "relatives|next of kin(?! contacts?)|(?:names? of )?(?:your )?(?:brothers and sisters|siblings|spouse|partner|children|dependants?|dependents)|(?:vos |votre |de vos )?(?:proches|ayants droit|conjoint(?:e)?|enfants a charge|freres et soeurs)|marital status|etat matrimonial|composition (?:du foyer|familiale)|household (?:members|composition)",
  passkey: "cles? d acces(?! (?:api|aws|s3|distant))",
  password:
    "(?:password manager|password) vaults?|vaults? of passwords|coffres?(?: forts?)? (?:de |a |des |de vos )mots de passe",
  token:
    "magic (?:sign in |login )?links?|(?:sign in|login) links?|liens? (?:magiques?|de connexion)",
  otp: "one time (?:codes?|passwords?|passcodes?)|codes? a usage unique|verification codes?|codes? de verification|login codes?|codes? de connexion(?: temporaires?)?",
  totp: "(?:qr codes?|codes? qr) (?:de |d |for |used for )?(?:votre |your |la |the )?(?:2fa|mfa|totp|double authentification|authentification|two factor(?: authentication)?|authenticator)|(?:2fa|mfa|totp|two factor|authenticator) (?:qr codes?|enrollment codes?)|(?:cles?|codes?|secrets?|graines?) (?:secrete? |qr )?(?:de |d )?(?:votre |l )?application d authentification|qr codes? (?:secret|de double authentification|d enrolement)|nouveau qr code|authenticator (?:app )?(?:secrets?|keys?|seeds?|qr codes?)|qr (?:secrets?|seeds?)|(?:2fa|mfa|two factor|otp) (?:secrets?|seeds?|keys?)|(?:cles?|secrets?|graines?) (?:de )?(?:2fa|mfa|totp|double authentification)",
  transactions:
    "(?:recent|payment|card|bank|account) transactions?|transactions?(?: (?:bancaires|recentes|history))?|releves? d operations?|operations? (?:bancaires?|recentes?|effectuees?|du compte)|les operations|mouvements? (?:bancaires?|(?:de|du|sur) (?:votre |le )?comptes?)|virements? (?:effectues|recus)|payment history|historique (?:des |de vos )?(?:paiements|operations|transactions)|purchases made with your card",
  balance:
    "soldes?(?: (?:du|de votre|de vos) comptes?)?|balances?|montant disponible",
  loan: "(?:offres? de |dossier de |tableau d )?(?:prets?|amortissement)(?: (?:immobiliers?|auto|personnels?|etudiants?|conso(?:mmation)?))?|(?:vo(?:tre|s) )?credits?(?: (?:en cours|immobiliers?|auto|conso(?:mmation)?|a la consommation|renouvelables?))|votre credit|mortgages?|(?:car|home|personal|payday|auto) loans?|outstanding amount|dettes?|debts?|borrowing",
  creditscore:
    "credit (?:scores?|reports?|ratings?|files?|histor(?:y|ies)|checks?)|notes? de (?:solvabilite|credit)|scores? (?:de credit|de solvabilite|bancaires?)|solvabilite|cotes? de credit|creditworthiness|affordability (?:score|assessment)",
  savings: `${your}(?:epargne|placements?|investissements?|investments?|savings|pension|retraite)|(?:montant (?:de |des )(?:vos )?)?placements?|(?:de|en|d|l) epargne|investments?(?: portfolios?| accounts?)?|savings?(?: (?:accounts?|plans?|balances?))?|livrets? (?:a|d epargne|bleu)|assurances? vie|(?:plans?|comptes?) (?:d )?epargne|pension (?:pots?|plans?|funds?|details)|portefeuille (?:d actions|de titres|boursier)|stock portfolios?|brokerage accounts?`,
  wallet:
    "phrases? (?:secretes?|de recuperation|mnemoniques?)(?: (?:de|du) (?:votre )?(?:portefeuille|wallet))?|(?:seed|recovery|secret) (?:phrases?|words)|portefeuilles? (?:crypto|numeriques?|electroniques?|bitcoin|d actifs numeriques)|(?:crypto(?:currency)?|bitcoin|digital) wallets?(?: address(?:es)?)?|wallet address(?:es)?|adresses? (?:de |du )?(?:votre )?(?:portefeuille|wallet)(?: crypto)?|cle privee de (?:votre )?portefeuille",
  invoice:
    "factures?|invoices?|bills|billing (?:history|statements?|records?)|receipts?|devis|quotes",
  benefits:
    "allocations?(?: (?:familiales?|logement|chomage))?|(?:dossier d )?aides? (?:au logement|sociales?|financieres?)|(?:notification|montant|liste) (?:d |de |des )(?:vos )?allocations?|(?:housing|heating|welfare|disability|unemployment|social|child) (?:benefits?|grants?|allowances?)|benefit (?:awards?|claims?|payments?)|(?:grant|award) (?:letters?|decisions?|amounts?)|prestations?(?: sociales| familiales)?|rsa|apl|minima sociaux|benefits you receive",
  gender: `sexe|genre(?! (?:de|d) )|civilite|gender|${your}title|sex|title(?= (?:place|date|first|surname|name))|pronouns?`,
  photo:
    "photos?(?: d identite| de profil| taken)?|photographs?|portraits?|pictures? of you|profile (?:pictures?|photos?|images?)|head ?shots?|images? de vous|selfies?|avatars?",
  vehicle:
    "registration (?:numbers?|plates?) of (?:the|your) (?:car|vehicle)|(?:number|licen[cs]e|registration) plates?(?: numbers?)?|vehicle (?:registration|identification)(?: numbers?)?|plaques?(?: d immatriculation| mineralogiques?)?|(?:numeros? d )?immatriculations?|cartes? grises?|certificats? d immatriculation|vin(?: numbers?)?|(?:make|model) of your (?:car|vehicle)|modele de (?:votre )?(?:voiture|vehicule)",
  contacts:
    "address books?|contact lists?|(?:your|phone|uploaded|synced) contacts|repertoires?(?: telephoniques?)?|carnets? d adresses|(?:liste (?:de |des )(?:vos )?|vos )contacts|friends? lists?|liste d amis",
  social:
    "(?:pseudonyme|compte|identifiant|profil|nom)s? (?:du |de |d un |sur (?:le |les )?)(?:vos )?reseaux? socia(?:l|ux)|comptes? (?:de )?(?:reseaux? sociaux|facebook|instagram|linkedin|tiktok|twitter|x)|(?:linked )?social (?:media )?(?:accounts?|handles?|profiles?|logins?)|(?:facebook|instagram|linkedin|tiktok|twitter|snapchat) (?:accounts?|handles?|profiles?)|reseaux? socia(?:l|ux) (?:lies?|associes?|relies?)",
  emergency:
    "(?:next of kin|emergency|ice) contacts?(?: (?:details|numbers?|person))?|(?:contacts?|personnes?|numeros?) (?:a (?:contacter|prevenir|joindre) )?(?:en cas )?d urgence|personne a prevenir",
  genetic:
    "(?:resultats? (?:d analyse |de (?:votre )?test )?)?(?:adn|genetiques?)|(?:tests?|analyses?|profils?|donnees|sequences?|resultats?(?: de tests?)?) (?:genetiques?|genomiques?|adn)|(?:dna|genetic|genomic|genome)(?: (?:tests?|data|results?|samples?|profiles?|information|sequences?))*|genomes?|ancestry (?:data|reports?|results?)",
  disability:
    "(?:taux d |carte (?:mobilite )?(?:inclusion|d )?)?(?:invalidite|incapacite)|handicaps?|rqth|amenagements? (?:lies? au handicap|d examen|de poste)|disabilit(?:y|ies)(?: (?:certificates?|status|records?|ratings?))?|reasonable adjustments?|special needs",
  appointments:
    "(?:medical |doctor s? |clinic |hospital )?(?:appointments?|visits?)(?= |,|$)|rendez vous(?: (?:medicaux|chez le medecin|a la clinique))?|(?:dates? (?:de |des )(?:vos )?)?consultations?|clinic visits|dates? of (?:your )?(?:visits?|treatment|service)",
  jobtitle: `${your}(?:role|positions?(?! (?:au|aux|dans|in|on|gps|geo))|fonction|poste|metier|profession|occupation|job|grade)|fonctions?(?: occupee)?|(?:intitule |nom )?(?:de |du )poste|job (?:titles?|roles?|positions?)|positions?(?= )(?! (?:au|aux|dans|in|on|gps|geo))|occupations?|professions?|service d affectation|years of service|anciennete`,
  employeeid:
    "matricules?(?! nationa)(?: (?:salarie|agent|interne))?|(?:staff|employee|personnel|payroll|badge) (?:numbers?|ids?|identifiers?)|numeros? (?:de )?(?:salarie|agent|badge|matricule)",
  evaluation:
    "(?:entretiens?|evaluations?)(?: (?:annue(?:l|ls|lle|lles)|professionnel(?:le)?s?|d evaluation))?|appraisals?|performance (?:files?|reviews?|ratings?|evaluations?|records?)|(?:disciplinary|personnel|hr) (?:files?|records?|actions?)|dossiers? (?:du personnel|disciplinaires?|rh)|sanctions? disciplinaires?|avertissements?",
  cv: "cvs?|curriculum(?: vitae)?|job applications?|application (?:forms?|files?|letters?)(?! fee)|candidatures?|lettres? de motivation|cover letters?|parcours professionnel|employment history",
  absences:
    "(?:sick|parental|annual|maternity|medical) leave(?: (?:dates?|records?))?|(?:arrets?|conges?) (?:de travail|maladie|maternite|paternite|parental|payes)|conges|absences?|leave (?:records?|dates?|balances?)|holiday records?",
  student:
    "(?:student|pupil) (?:numbers?|ids?|records?|files?)|(?:numeros? |cartes? )?(?:d )?(?:etudiant|eleve)s?(?: numbers?)|(?:numeros?|dossiers?|cartes?) (?:d )?(?:etudiants?|eleves?)|dossiers? (?:scolaires?|universitaires?|pedagogiques?)|ine|enrol?ment (?:records?|numbers?)|education(?:al)? records?|parcours scolaire",
  grades: `${your}(?:notes|marks|grades|results|resultats)(?! (?:d |de )(?:performance|service|depistage|analyse|laboratoire|biologie|sang|sante|therapie|consultation|seance))|transcripts?|(?:exam|test|academic) (?:results|marks|grades|scores)|bulletins? (?:de notes|scolaires?|trimestriels?)|(?:releves?|moyennes?) (?:de )?notes?|notes (?:de (?:votre|l) (?:enfant|eleve)|obtenues|scolaires|d examen)|marks|grades|resultats (?:scolaires?|aux? examens?|d examens?)|report cards?|moyennes`,
  software:
    "(?:browser|operating system|os)(?: (?:types?|versions?|you use|and (?:operating system|os)))*|(?:versions?|types?|modeles?|nom) (?:de |du |de votre |de l )?(?:navigateur|systeme(?: d exploitation)?|logiciels?)|navigateur(?: (?:utilise|internet))?|systeme d exploitation|user agents?",
  logs: "horodatages?(?: (?:de |des )(?:vos )?(?:connexions?|acces))?|(?:dates?|heures?|historique|journaux|journal|traces?) (?:et heures? )?(?:de |des )(?:vos |votre )?(?:derniere )?connexions?|(?:login|sign ?in|log ?in|access|connection|session) (?:logs?|times?|records?|histor(?:y|ies)|timestamps?|dates?)|(?:dates?|times?) (?:and times? )?of (?:each |your )?(?:last )?(?:sign ins?|log ?ins?|connections?)|last login",
  purchases: `(?:${your})?(?:orders?|commandes?|achats?|purchases?)(?: (?:passees?|history|details|recents?))?|(?:past|previous|recent) (?:orders|purchases)|(?:order|purchase|shopping) (?:history|records?|details)|historique (?:d |de |des )(?:vos )?(?:achats?|commandes?)|articles? achetes?|items? (?:bought|purchased)|wish ?lists?|panier`,
  preferences: `${your}(?:interests?|preferences?|gouts|centres? d interet|choix)|(?:stated |declared |wish list )?interests(?= |,|$)|(?:marketing|dietary|food|reading|music|communication|advertising) preferences?|preferences? (?:alimentaires?|publicitaires?|de (?:lecture|communication|contact)|musicales?)|centres? d interets?|genres you (?:prefer|like)|likes and dislikes|profil publicitaire|marketing (?:profile|segment)`,
  calls:
    "(?:journal|journaux|releves?|historique|liste|detail) (?:d |des |de vos )?appels?|(?:call|phone) (?:logs?|records?|histor(?:y|ies)|details|metadata)|records? of (?:the )?calls?(?: you (?:made|received))?|numbers? you (?:called|dialled)|numeros? appeles|fadettes?|appels (?:passes|emis|recus)",
  travel:
    "(?:cruise|hotel|flight|travel|train|holiday|accommodation|trip)? ?(?:bookings?|reservations?|itinerar(?:y|ies))(?: (?:de (?:voyage|vol|train|hotel)|details|references?|numbers?|history))?|(?:billets?|vols?|voyages?|sejours?|chambres?) reserves?|(?:details|dates?) (?:of|de) (?:your|votre) (?:stay|sejour|trip|voyage)|billets? (?:d avion|de train)|(?:boarding pass(?:es)?|cartes? d embarquement)|numeros? de (?:vol|reservation)|flight (?:details|numbers?|history)|frequent flyer|dates? (?:de|d) (?:sejour|voyage|arrivee)|arrival and departure dates",
  recordings:
    "(?:security|cctv|surveillance|camera|doorbell|video) (?:footage|recordings?|videos?|images?|clips?)|footage(?: of you)?|(?:videos?|images?|enregistrements?|sequences?) (?:video |audio |videos? )?(?:de |des )?(?:video ?)?(?:surveillance|filmees?|cameras?|protection)|sequences? video|(?:audio|voice|video|call|phone) recordings?|recordings? of (?:you|your voice|calls?|your calls?)|enregistrements? (?:vocaux|audio|video|telephoniques?|d appels?|de (?:vos |votre )?(?:appels?|voix|conversations?|messages))|recordings|voice commands?|commandes? vocales?|videosurveillance|messages? vocaux enregistres",
  customerid:
    "(?:customer|client|member(?:ship)?|account|subscriber|policy ?holder(?= (?:number|id))|card ?holder(?= (?:number|id))|loyalty) (?:numbers?|ids?|references?|identifiers?)|(?:numeros?|references?|identifiants?) (?:de |d )?(?:client|adherents?|abonnes?|societaire|membre|fidelite)",
  loyalty:
    "(?:reward|loyalty|bonus) (?:points?|balances?|cards?|accounts?|schemes?|programm?es?|status)|points (?:balances?|total)|(?:points?|cartes?|soldes?|programmes?|comptes?) (?:de )?(?:fidelite|points)|cagnottes?|avantages fidelite|air miles",
  support:
    "(?:support|help ?desk|complaint|service|assistance) (?:tickets?|requests?|cases?|conversations?|messages?|enquiries|chats?)|tickets? (?:d assistance|de support|sav)|(?:echanges|conversations?|discussions?|correspondances?|messages)(?: que vous avez eus)? (?:avec|au|aupres) (?:de |du )?(?:notre |nos |le |les )?(?:service(?: (?:client|apres vente|consommateurs?))?|conseillers?|support|sav|assistance|hotline)|(?:demandes?|reclamations?) (?:d assistance|au service client|sav)|complaints? (?:you (?:made|filed)|records?|history)|reclamations?|conversations? with (?:our )?(?:support|customer service|advisers?|agents?)|customer service (?:notes|records?|history)",
  claim:
    "(?:insurance|accident|damage) claims?(?: (?:files?|history|records?|numbers?|details|forms?))?|claims? (?:files?|history|records?|numbers?|details|forms?|information)|(?:dossiers? |declarations? )?(?:de |d )?sinistres?|constats?(?: amiables?| d accident)?|accident (?:reports?|records?)|rapports? d expertise|indemnisations? percues",
  judicial:
    "court (?:documents?|records?|fines?|files?|orders?|judge?ments?|decisions?|cases?)|criminal (?:records?|convictions?|histor(?:y|ies)|background)|(?:casiers?|donnees|dossiers?|antecedents?|procedures?|decisions?|condamnations?) (?:judiciaires?|penales?|de justice)|jugements?|(?:extraits? (?:de )?)?casier|convictions|plaintes? deposees?|proces verba(?:l|ux)|background checks?|decision du tribunal|legal (?:files?|proceedings|records?)",
  birthcert:
    "(?:actes?|extraits?|copies?) (?:d etat civil|de (?:naissance|mariage|deces))|livrets? de famille|(?:birth|marriage|death|adoption) certificates?",
  residence:
    "titres? de sejour|cartes? de (?:sejour|resident)|visas?|residence (?:permits?|cards?)|(?:immigration|visa) (?:status|documents?|records?)|green cards?|work permits?|permis de (?:sejour|travail)",
};
/**
 * Wordings missed on every corpus opened so far. Written as families of
 * phrases, not as the sentences that revealed them.
 */
const late: Record<string, string> = {
  hash: "(?:salted |unsalted )?(?:bcrypt|argon2(?:id|i|d)?|sha ?(?:1|256|512)|md5|scrypt|pbkdf2) hash(?:es)?|salted (?:bcrypt )?hash(?:es)?|empreintes? (?:bcrypt|argon2|sha ?256|md5|hash|hache)(?: (?:de |du |des )(?:votre |vos )?mots? de passe)?|empreintes? cryptographiques?|empreintes?(?=[ ,]hash)|(?:mdp|mots? de passe|passwords?) (?:hashe?s?|haches?|hashed|hached)|hash of your \\w+ passwords?",
  address:
    "postales?(?=[ ,]|$)|(?:home|place|street) (?:where )?you live|lieu de residence|adresses? de residence|residential address(?:es)?",
  email:
    "adresses?(?= (?:et )?(?:mail|e mail|courriel) et postale)|professional e ?mails?|emial(?: ad+res+)?",
  phone:
    "(?:numeros? de )?gsm|lignes? directes?|(?:numeros?|lignes?) (?:fixes?|directs?|de contact|pour vous joindre)|direct (?:lines?|dials?|numbers?)|contact numbers?|(?:your|office|home|work) (?:extension|landline)|landlines?",
  firstname:
    "first(?= and (?:last|family) names?)|first(?= last name)|(?:prenoms?|given names?)",
  name: "(?<=\\bfirst and )last names?|patronymes?|nom de naissance|nom d usage|maiden names?",
  gender: `title(?= (?:e ?mail|birthday|date|surname|first|address|place))|(?:mr|mrs|m|mme) (?:or|ou) (?:mr|mrs|m|mme)`,
  username:
    "pseudos?(?: de (?:connexion|jeu|forum))?|(?:screen|display|login|gamer|forum|account) names?|nicknames?|handles?|nom de compte|gamertags?",
  employer: `(?:compan(?:y|ies)|firm|organi[sz]ation|employer) (?:names?|you (?:work|worked) for|that employs you)|names? of (?:your|the) (?:employing |current )?(?:employer|company|firm)|(?:employing) (?:company|organi[sz]ation)|who you work for|where you work(?! address)|(?:entreprise|societe|structure|organisme) (?:ou vous travaillez|pour laquelle vous travaillez|qui vous emploie)|raison sociale de votre employeur|(?:votre|nom de (?:la|votre)) (?:societe|entreprise)|(?<=[a-z],)(?:compan(?:y|ies)|societe|entreprise)(?=,|$)`,
  jobtitle:
    "(?<=(?:nom|prenom|name|record|summary|surname),)(?:position|fonction|poste|role)(?=,|$)|qualification professionnelle|niveau hierarchique",
  income:
    "(?:montant|niveau) (?:de |des )(?:vos |votre )?(?:ressources|revenus|salaires?)|ressources(?= (?:mensuelles|annuelles|financieres|declarees|transmises))|vos ressources|how much you (?:earn|make)|what you (?:earn|are paid)|(?:household|annual|monthly) (?:income|earnings|resources)|quotient familial",
  benefits: `(?:montants? (?:de |des ))?(?:vos )?aides? (?:versees?|percues?|recues?|sociales?|attribuees?)|vos allocations|welfare payments?|benefits? (?:you (?:receive|claim|get)|payments?|awards?)|(?:housing|council tax|child|disability) (?:benefit|support|reduction)s?`,
  family: `composition (?:de (?:votre|la|leur) (?:foyer|famille|menage)|du (?:foyer|menage))|(?:make ?up|composition|members?) of (?:your|the) (?:household|family)|filiations?|noms? de (?:vos|votre) (?:parents?|pere|mere|enfants?)|parents? names?|names? of your (?:parents?|children|partner|spouse)|(?:custody|guardianship) (?:arrangements?|details|orders?)|garde (?:alternee|des enfants|de l enfant)|situation (?:familiale|maritale|matrimoniale)|personnes a charge|regime matrimonial|details? of your household`,
  health: `(?:comptes? rendus?|resultats?|rapports?|bilans?) (?:d |de |des )?(?:vos |votre )?(?:analyses?|examens?|laboratoire|biologie|imagerie|radiologie|consultations?|operations?|medica(?:l|ux)|sante)|bilans? (?:medica(?:l|ux)|sanguins?|de sante)|(?:rapports?|avis|suivis?|certificats?) medica(?:l|ux)|vos (?:analyses|examens|pathologies|antecedents)|heart rate(?: (?:records?|data))?|frequence cardiaque|(?:clinical|wound care|nursing|treatment|care|progress) (?:observations?|notes?|plans?|findings?)|(?:radiologist|physician|doctor|consultant|therapist|specialist|gp) s? ?(?:findings?|reports?|notes?|opinions?|letters?)|(?:description|nature|details) of (?:your|the) (?:injur(?:y|ies)|illness|condition|symptoms?)|(?:injury|illness|sickness) (?:details|reports?|records?)|symptomes?|symptoms?|(?:medical|allergy|health) alerts?|plans? (?:de soins|d accompagnement)|fiches? d accompagnement|scan (?:results|images)|dates? of your (?:scans?)|poids|weight and height|(?:drug|alcohol) (?:tests?|screenings?)`,
  disability: "registered disabled|(?:fact|statut) (?:that )?you are disabled",
  location: `(?:historique (?:de |des )?(?:vos )?)?(?:trajets?|parcours|itineraires?|deplacements?|courses?)(?: (?:geolocalis\\w+|enregistres|effectues|realises))+|historique (?:de |des )(?:vos )?(?:trajets?|deplacements?|parcours|positions?)|(?:your |the )?(?:ride|route|trip|running|parking|vehicle|tracker) (?:locations?|routes?|positions?)|routes? (?:recorded|you (?:recorded|ran|rode|took))|places? where (?:your|you) [a-z ]{2,30}|(?:start|pick ?up|drop ?off) (?:and (?:end|drop ?off) )?(?:points?|locations?)|points? de depart|vos (?:trajets|courses|parcours)|lieux? (?:ou|de) (?:votre|vos|vous) [a-z]+`,
  device:
    "identifiants? (?:materiel |technique |unique )?(?:de |du |d )?(?:votre |la |l |ta )?(?:smartphone|ordinateur|tablette|box|terminal|equipement|appareil|telephone|montre|objet connecte)|identifiants? materiels?",
  totp: "(?:secrets?|cles?|graines?|seeds?) (?:utilisee?s? |employee?s? |servant )?(?:par |de |a |d )?(?:votre |l |vos |le )?(?:application|appli|applications|generateur) (?:d |de )(?:authentification|codes?|validation)|(?:setup|secret|shared|enrol?ment|pairing) (?:keys?|secrets?|codes?|seeds?) (?:behind|for|of|from|in|used by) (?:your |the )?authenticators?(?: apps?)?|authenticators? (?:app )?(?:setup|enrol?ment|pairing|shared) (?:keys?|codes?|secrets?)|seeds? (?:that )?(?:generate|used to generate|behind|for|of) (?:the |your )?(?:codes?|authenticators?|one time)[a-z ]{0,30}|secrets? (?:for|of|behind) (?:your |the )?authenticators?(?: apps?)?",
  recovery:
    "(?:single use |one time |unused |printed )?(?:rescue|backup|back up|recovery|emergency|scratch) (?:codes?|keys?)|codes? (?:de )?(?:secours|recuperation|urgence|depannage)(?: a usage unique)?",
  otp: "(?:incoming |text(?:ed)? |sms )(?:passcodes?|codes?|pins?)|sms (?:passcodes?|codes?)|(?:passcodes?|codes?) (?:sent|received|texted) (?:by|via|to|over|in) (?:sms|text|your phone)[a-z ]{0,9}|codes? (?:a (?:six|6|quatre|4|huit|8) chiffres )?(?:recus?|envoyes?|transmis) (?:par|via|sur) (?:sms|texto|telephone|votre telephone)|(?:six|6|four|4) digit codes?",
  session:
    "(?:live |active |open )?session (?:records?|data|identifiers?|ids?)",
  apikey:
    "(?:secret |private )?keys? (?:you use |used )?(?:to call|for|to access) (?:our |the |your )?(?:\\w+ )?apis?|cles? (?:secretes? )?(?:pour |d acces a |de |d )(?:notre |l |votre )?api|api (?:secrets?|credentials?)",
  passkey:
    "(?:hardware |physical |registered )?security keys?(?! (?:codes?|numbers?))|(?:references? de )?(?:vos |votre |les |des )?cles? de securite(?: (?:physiques?|enregistrees?|materielles?))?|fido2?(?: keys?)?",
  expiry:
    "(?:sa |leur |its |their |your card s )?dates? de (?:fin de )?validite|its (?:expiry|expiration)(?: dates?)?|valid (?:until|thru)(?: dates?)?",
  invoice: "(?:vos |votre )?factures? d(?:e |es | )?(?:eau|gaz|telephone)",
  bank: "numeros? de (?:vos |votre )?comptes?(?! (?:client|fidelite|utilisateur))|comptes? cheques?|remittance (?:forms?|advice|slips?)|account (?:and sort|details)(?: codes?)?|releves? de comptes?|payee details|direct deposit (?:details|information|forms?)",
  transactions: `(?:vos |des |les |votre )?operations(?: (?:des|du|de (?:la|vos|votre)) [a-z ]{2,30}(?:mois|comptes?|semaines?|jours|annees?))|historique (?:de |des )(?:virements|depenses|operations)|(?:payments?|transfers?) (?:you )?(?:made|received|sent)|spending (?:history|records?)|mouvements`,
  history:
    "(?:articles?|pages?|contenus?|videos?|films?|livres?|sites?|programmes?) (?:que )?(?:vous )?(?:avez )?(?:lus?|consultes?|consultees?|visites?|vus?|visionnes?|ecoutes?|regardes?|empruntes?)|(?:articles?|pages?|videos?|films?|books?|shows?|programmes?) (?:that )?(?:you )?(?:have |ve )?(?:read|watched|viewed|visited|borrowed|streamed)|(?:reading|watch|viewing|listening|borrowing) (?:history|records?|lists?)|historique (?:de |d )?(?:lecture|emprunts?|ecoute|navigation|visionnage)",
  preferences: `(?:themes?|sujets?|rubriques?|topics?|authors?|teams?) (?:que )?(?:you |vous )(?:follow|suivez|aimez|like|chose|avez choisis?)|(?:product|style|size|travel|seat|meal|content|privacy|contact) preferences?|preferences? (?:de |d |en )?(?:produits?|voyage|repas|style|contact|achat)`,
  customerid:
    "numeros? de (?:licence|carte) (?:d |de )?(?:adherents?|membres?|abonnes?|federale?|lecteurs?)|(?:library|membership|licen[cs]e|club) (?:card )?numbers?|numeros? (?:de )?(?:contrat|abonnement|compte client|dossier client)|(?:contract|policy|account holder|case) (?:numbers?|references?)",
  ssn: "numeros? d assuree? sociale?|niss|(?:numeros? )?(?:avs|nas|n a s|inami)|(?:numeros? de |du )?registre national|(?:national|ni) (?:insurance )?(?:id|identification) numbers?(?= and| or|,|$)|(?:n|no) (?:de )?secu(?:rite)?(?: sociale)?|pps numbers?|ppsn",
  idcard:
    "(?:copies? (?:de |d )?)?(?:votre |vos |la |une )?(?:cartes?|cards?)(?: nationales?)? (?:d )?identite|cartes? nationales?|(?:numeros? )?(?:de |du |de la )?(?:votre |vos )?cartes? (?:nationales? )?d identite|national id(?: (?:cards?|numbers?))?|id cards?|pieces? d identite (?:carte|cni)",
  identity: `(?:scans?|copies?|photos?|images?) of (?:your |the |an? )?(?:ids?|identity documents?|identification)|(?:the |your )ids?(?= (?:you|documents?|scans?|that|,|$))|(?:id|identity|identification) (?:documents?|papers?|scans?|checks? (?:results|images))|pieces? d identite|(?:papiers|titres?) d identite`,
  proof:
    "(?:recent )?(?:utility|council tax|energy|water|gas|electricity) bills?|justificatifs? d(?:e | )adresse",
  birthplace:
    "lieu(?= (?:et non [a-z ]{2,12} )?de (?:votre |leur )?naissance)|place of (?:your |their )?birth|lieu de votre naissance|where you were born|(?:town|city|country) of birth|pays de naissance",
  birthdate:
    "date de (?:votre |leur )naissance|naissance date|(?:date de )?naiss|date of your birth|ages?(?= (?:and|et|,)|,|$)|annee de naissance|year of birth",
  biometric:
    "face (?:scan|map|image|template)s?|(?:video|selfie|liveness) (?:selfie|check|scan)s?|empreintes?(?: digitales?)? (?:du|de) (?:doigt|pouce|main)s?|contour de (?:la )?main",
  intimate: `(?:votre |your )(?:confession|religion|foi|faith|beliefs?|convictions?|ethnicity|origine|origines|race|orientation)|(?:union|party|trade union) (?:membership|affiliation)|(?:fact that )?you (?:belong|belonged) to (?:the|a) (?:union|party|church)|appartenance (?:syndicale|politique|religieuse)|(?:political|religious|philosophical) (?:opinions?|views?|beliefs?|affiliations?)|opinions? (?:politiques?|religieuses?|syndicales?)|sexual (?:orientation|preferences?|life)|orientation sexuelle|vie sexuelle|trade union`,
  claim: `(?:paperwork|papers|file|documents?) (?:for|about|on) your [a-z ]{0,20}claims?|(?:collision|compensation|workers compensation|home|motor|travel) claims?(?: (?:files?|details|records?))?`,
  contract: `(?:tenancy|lease|rental|employment|work|loan|service|supplier) (?:agreements?|contracts?)|(?:contrat|bail)s? (?:d assurance|de location|d habitation|de travail|d abonnement)(?: habitation| auto)?|contracts? (?:we|you) signed(?: with you)?|contrats? (?:signes?|que vous avez signe)|donation (?:amounts?|history)|your lease|votre bail`,
  grades: `notes(?=,? absences)|(?<=dossier scolaire,)notes|(?:exam|class|module|course) (?:marks|scores|results)`,
  loyalty: `(?:rewards?|bonus|points|miles) balances?|solde(?:s)? de (?:vos )?points(?: fidelite)?|points (?:cumules|acquis)`,
  logs: `(?:dates?|heures?|times?|records?) (?:and times? |et heures? )?(?:of |de |des )(?:each |every |all |vos |chaque )?(?:sign ins?|log ?ins?|connexions?|visits? to the site)|records? of each (?:sign in|log ?in)`,
  mutual: `(?:supplemental|voluntary|vision|dental|supplementary) (?:coverage|insurance|cover|plan)(?: elections?| choices?)?|garanties? (?:sante|de (?:votre )?(?:mutuelle|complementaire))`,
  emergency: `next of kin(?: (?:you )?(?:nominated|named|gave|details))?|personnes? de confiance|(?:contact|person) to (?:call|notify|reach) in (?:an |case of )?(?:emergency|accident)|personnes? autorisees? a (?:venir )?chercher`,
  messages: `(?:content|contents|contenu) (?:of |de |des )(?:your |vos |the )?(?:messages?|conversations?|exchanges?|discussions?|chats?)|(?:vos |votre )(?:echanges|discussions|conversations)(?! avec)|messages? (?:prives?|exchanged|you (?:sent|wrote))`,
  travel: `(?:seat|boarding) (?:numbers?|details)|(?:numeros? de )?(?:place|siege)s? (?:de train|d avion)|passenger name records?|pnr|trip itinerar(?:y|ies)|(?:check ?in|check ?out) dates?`,
  vehicle: `(?:number|licen[cs]e|registration) plates?|(?:make|model|registration) (?:and (?:model|registration) )?of your (?:car|vehicle|van|motorbike)|numero de chassis|numero de serie du vehicule`,
  tax: `avis d imposition|tax (?:returns?|assessments?)|(?:taxpayer|tax) (?:identification |payer )?(?:numbers?|ids?|references?)|(?:schedule )?k ?1s?(?: forms?)?|1099s?|numeros? (?:de )?(?:tva|tin)|utr(?: numbers?)?`,
};
for (const [id, more] of Object.entries(late))
  synonyms[id] = synonyms[id] ? `${more}|${synonyms[id]}` : more;
/** Wordings found missing while reading the errors of 0.8, in opened texts. */
const evidence: Record<string, string> = {
  expiry: "(?<=(?:card|carte)(?: s)? )(?:expiration|expiry) dates?",
  evaluation: "notes de (?:performance|service|l employeur)",
  pin: "(?<=(?:card|carte) )pins?",
  identity:
    "(?:other )?(?:government|state|federally)(?: or (?:state|government))?(?: |-)?(?:issued)? (?:identification|identifiers?|ids?)(?: (?:numbers?|documents?|cards?|information))?|(?:other )?(?:forms? of )?government identifiers?|military (?:id|identification)(?: (?:numbers?|cards?))?|(?<!(?:account|badge|card|client|contract|customer|device|employee|employer|equipment|file|insurance|invoice|licen[cs]e|member|membership|order|patient|payment|personnel|plan|policy|product|staff|student|subscriber|tax|taxpayer|user|vehicle|worker) )(?:personal )?identification numbers?|numeros? d identification(?= (?:national|personnel|officiel)|,| et | ou |$)",
  idcard:
    "state (?:identification|id) (?:cards?|numbers?)|(?<=licen[cs]e or )(?:state )?identification (?:cards?|numbers?)|pieces? nationales? d identite",
  insurance:
    "(?<=(?:and|or|as|,) )insurance (?:information|details|numbers?|ids?)|insurance (?:policy|member|subscriber|claims?) (?:information|numbers?|ids?)",
  prescription:
    "(?:medications?|prescriptions?|pharmacy) (?:information|details|data|names?|history)|medications?(?= |,)(?=,| and| or)",
  health:
    "dossiers? (?:de )?(?:patients?|hospitaliers?|medicaux|medical)|(?:hospital|patient|clinical) (?:files?|charts?|notes?|records?)|(?:therapy|therapist s|counsell?ing|psychotherapy|doctor s) notes?|notes de (?:therapie|consultation|seance)|(?:resultats?|comptes? rendus?) d analyses?|diagnos(?:is|es|tics?)|(?:immuni[sz]ation|nurse s office|vaccination) records?|medical charts?|letters? from (?:your )?(?:gps?|doctors?)|resultats? d analyses? medicales?|projets? d accueil (?:individualise|medicalise|personnalise)",
  name: "(?:noms?|names?) (?:de|of) (?:votre|your) (?:enfant|child)|display names?",
  phone:
    "(?:cell|mobile) (?:numbers?|nos?)|(?:numeros?) (?:de votre ligne|depuis lequel vous appel\\w+)|votre numero de ligne",
  benefits:
    "montant de vos (?:aides|allocations|prestations)|entitlement to (?:public )?(?:assistance|benefits)|public assistance",
  travel:
    "vos (?:itineraires|reservations|billets)|(?:dates?|horaires?) de (?:votre |vos )?sejours?|trips? (?:booked|taken)|ride history",
  loyalty: "frequent flyer (?:numbers?|accounts?|ids?)",
  vehicle: "(?:car|vehicle) s (?:number |licen[cs]e )?plates?(?: numbers?)?",
  transactions:
    "(?:vos )?(?:dernieres|recentes) operations(?: bancaires)?|operations (?:recentes|bancaires)",
  purchases:
    "what you (?:ordered|bought|purchased)|ce que vous avez (?:commande|achete)",
  calls:
    "logs? of who you called|who you (?:called|phoned|rang)|relevees? (?:detaillant )?(?:les |des )?numeros? appeles",
  history:
    "pages (?:que )?vous avez (?:visitees|consultees)|pages you (?:browse|browsed|visit|visited|opened)",
  support:
    "tickets? (?:que vous avez )?ouverts?(?: aupres de)?|(?:transcripts? of )?your chats? with (?:our |the )?(?:help ?desk|support|staff|agents?)",
  emergency:
    "(?:proche|personne)s? a (?:joindre|prevenir|contacter)(?: en cas (?:de (?:probleme|besoin)|d urgence|d accident))?",
  intimate: "(?:the )?(?:sexual )?orientation (?:you selected|sexuelle)",
  appointments: "session times?|horaires? de (?:vos )?rendez vous",
  contract: "(?:your )?signed agreements?|commercial terms",
  income:
    "(?:date|montant) (?:de |du )?(?:calcul|versement) (?:de |des )?(?:salaires?|remuneration)",
  location: "passages? aux? (?:barrieres?|peages?)|pick ?up coordinates",
  card: "(?:credit|debit|payment|bank) cards? (?:information|details|data)|donnees? de cartes?",
};
for (const [id, more] of Object.entries(evidence))
  synonyms[id] = synonyms[id] ? `${more}|${synonyms[id]}` : more;

/**
 * Shared nouns: "medical, or health insurance, information". The adjective
 * stands alone and its noun comes later, whatever stands between them.
 */
const shared: Record<string, string> = {
  health:
    "(?:medical|health|clinical)(?=(?:[ ,]related|[ ,](?:and|or)(?! safety)(?:[ ,]\\w+){0,4})[ ,](?:information|records?|data|details|history|files?)\\b)|(?:motifs? (?:de |d )(?:votre |une )?)?hospitali[sz]ations?",
  hash: "(?:hashed|scrambled|salted)(?:[ ,](?:and|salted|hashed)){0,2}[ ,](?:versions?|forms?|cop(?:y|ies)|strings?) of (?:your |the )?passwords?|versions?[ ,](?:chiffrees?[ ,]|salees?[ ,]|et[ ,])*hachees?(?:[ ,](?:et|salees?))*[ ,]de (?:votre |vos )?mots? de passe",
  idcard:
    "(?<=licen[cs]e(?: numbers?)?(?:,| or | and |,or ))(?:\\w+ ){0,2}ids?(?: (?:cards?|numbers?))",
  birthdate:
    "(?:jour|mois|annee|date)(?:(?: |,)(?:et|ou|jour|mois|annee|l|le|la|heure)){0,4} de (?:votre |leur |sa )naissance",
  family: "livrets? de famille",
};
for (const [id, more] of Object.entries(shared))
  synonyms[id] = synonyms[id] ? `${more}|${synonyms[id]}` : more;
/**
 * Data described by what it is for, instead of by its name: "the account your
 * salary is paid into", "the key that links your authenticator app". Written
 * as families of paraphrases after the first reading of the 0.9 corpora.
 */
const described: Record<string, string> = {
  totp: "(?:cles?|codes? qr|secrets?|qr codes?|keys?|seeds?)(?: \\w+)? (?:qui |that |which |permettant |servant |used )(?:\\w+ ){0,3}(?:relien?t?|lien?t?|associen?t?|synchronisen?t?|configurent?|activen?t?|links?|pairs?|connects?|sets? up|activates?|relier|lier|associer|configurer|link|pair|set up)(?: \\w+){0,3} (?:applications?|appli|authenticators?|generateurs?)(?: (?:d |de )?(?:authentification|codes?|app))?",
  refresh:
    "(?<=(?:jetons?|tokens?) (?:d )?acces (?:et|ou) )(?:de |d )?(?:rafraichissement|renouvellement|actualisation)|refresh(?= (?:and|or) access tokens?)|(?<=access (?:and|or) )refresh tokens?",
  health:
    "(?:resultats?|comptes? rendus?) (?:de |d |de vos |de votre )(?:examens?|radios?|irm|scanners?|biopsies?|laboratoires?|labo|bilans?(?: sanguins?)?|prises? de sang|consultations?)|bilans? (?:sanguins?|de sante)|(?:traitements?|soins?|pathologies?|maladies?|affections?|allergies?|blessures?)(?= (?:(?:medica\\w+|chroniques?|suivis?|en cours|prescrits?|recus?|qui |que |dont |pour lesque\\w+|declare\\w*)))|(?:injur(?:y|ies)|illness(?:es)?|condition|ailments?|symptoms?)(?= (?:(?:that (?:is |was )?)?being treated|for which you|you (?:are|were) (?:being )?treated|treated|diagnosed))|medical (?:reports?|opinions?|certificates?|assessments?)|(?:rapports?|expertises?|certificats?|avis) medica(?:l|ux|les?)|(?:lab|test|blood|scan|x ray|mri|biopsy) results",
  bank: "comptes? (?:bancaires? )?(?:sur lequel|ou|qui recoit|sur lesquels)(?: \\w+){0,4} (?:salaires?|pensions?|retraites?|allocations?|paies?|remboursements?|loyers?|virements?|verse\\w*)|accounts? (?:that |which |where |into which |to which )?(?:your |the |we )(?:\\w+ ){0,3}(?:(?:is|are|was|were|gets?) )?(?:pa(?:id|y)|sent|deposited|credited|debited|transfer(?:red)?)(?: \\w+)?(?: (?:into|to|in|from))?|direct deposit accounts?",
  cvv: "(?<=(?:expir\\w+ dates?|dates? d expiration|card numbers?|numeros? de cartes?|validite)(?:,| )(?:and |et |ou |or |the |le |les |its |their |, ?and )?)(?:the |le |its )?(?:internal |card |security )?(?:verification|validation|security|securite) (?:codes?|numbers?|values?)|(?:internal|card) (?:verification|validation|security) (?:codes?|numbers?|values?)",
  workaddress:
    "(?:adresses?|lieux?|site|sites) (?:du |de |des )?(?:site |lieu |bureau |locaux )?(?:ou |dans lesquels )(?:vous |ils |elles )(?:travaill\\w+|exerc\\w+)|(?:office|workplace|place of work) address(?:es)?|address(?:es)? (?:where|at which) you work",
  jobtitle:
    "(?<=(?:your|votre) )(?:position|grade|poste|metier)(?=(?:,| (?:and|et|in|dans|au|a|within)|$))",
  messages:
    "(?:courriers?|e ?mails?|messages?|lettres?) (?:qu |que |qui |that |which )(?:\\w+ ){0,3}(?:contien\\w+|conten\\w+|contained|held|stored|s y trouv\\w+|avez (?:recus?|envoyes?|echanges?))|(?:content|contents|contenu) (?:of|de) (?:your |votre |vos )?(?:mailbox(?:es)?|inbox(?:es)?|boites?(?: \\w+){0,3})",
  support:
    "(?:echanges?|conversations?|discussions?|correspondances?|chats?|tickets?|demandes?)(?: ecrit\\w*| telephoniques?)? (?:avec |aupres de |with )(?:notre |le |our |the )?(?:service|support|assistance|hotline|help ?desk|help ?line|customer|sav|conseiller)(?: \\w+){0,2}",
  recordings:
    "(?:videos?|images?|photos?|recordings?|enregistrements?)(?: \\w+)? (?:de |of |d )(?:vous|you)(?: (?:prises?|filmees?|taken|recorded|filmed|made))?|recordings? of (?:the |your )?(?:calls?|conversations?)(?: you made)?",
  history: "historiques? (?:de |d )?(?:navigation|internet|web|recherches?)",
  preferences:
    "centres? d interets?|gouts? \\w+|(?<=(?:vos|votre|your|and|et|,) )(?:loisirs|hobbies|interests|tastes)",
  absences:
    "(?:jours? de )?conges?(?= (?:de |pris|payes?|maladie|annuels?|parental\\w*|maternite))|(?:sick|vacation|holiday|annual) (?:leave|days?)|arrets? (?:de travail|maladie)",
  grades:
    "(?<=(?:ses|vos|leurs|les|your|their) )(?:notes|grades|marks)(?=(?:,| et| and|$))|bulletins? (?:scolaires?|de notes|trimestriels?)|bulletins? de \\w+ classes?",
  family:
    "situations? (?:de famille|maritales?|matrimoniales?)|etats? civils?(?=(?:,| et|$))|marital status|names? of (?:your )?(?:spouse|children|parents)",
  logs: "(?:times?|dates?|heures?|horaires?|moments?) (?:at which |ou |auxquel\\w+ |when )(?:you |vous )(?:\\w+ ){0,3}(?:logged|signed|connect\\w+|badge\\w*|entered|entr\\w+)(?: (?:in|on))?|journaux de connexion",
  gender: "(?<=(?:votre|your|leur|their) )(?:civilite|sex|sexe|genre)",
  income:
    "(?:montants?|amounts?) (?:de |of )(?:votre |vos |your )?(?:paies?|salaires?|remunerations?|traitements?|wages?|pay|salary|pensions?)|(?<=(?:votre|vos|your|exemple|example) )(?:salaires?|remunerations?|wages?|salary|earnings)",
  savings:
    "(?:avoirs?|capital|capitaux|cotisations?) (?:de |du )?(?:vieillesse|prevoyance|retraite|lpp|pilier)|(?:retirement|pension|401 ?k) (?:savings?|balances?|contributions?|funds?)",
  claim:
    "reclamations?(?= (?:d |aupres|faites|presentees|soumises))|(?:description|circumstances|details?) (?:of |de |d )(?:the |your |l |votre )?(?:accidents?|sinistres?|claims?)|(?:sinistres?|accidents?) (?:declares?|que vous avez declares?)|file opened for your (?:accident|claim)",
  contract:
    "(?:details? (?:de |of )?)?(?:votre |your )(?:forfait|abonnement|plan|subscription)(?=(?:,| et| and|$| souscrit))",
  customerid:
    "(?<=(?:votre|your) )(?:\\w+ )?account numbers?(?= (?:with us|chez nous))|numeros? (?:de )?(?:client|dossier|adherent|abonne)s?",
};
for (const [id, more] of Object.entries(described))
  synonyms[id] = synonyms[id] ? `${synonyms[id]}|${more}` : more;
/** Short and everyday names, from the audit of 0.9: each is a family. */
const everyday: Record<string, string> = {
  ssn: "(?:numeros? )?insee|numeros? de secu(?:rite)?|ssn (?:numbers?|no)|(?<=(?:and|,) (?:your )?)social(?= numbers?|,|$)",
  bank: "numeros? (?:de|du) (?:vos |votre |ton |ma |mon )?comptes?(?: (?:bancaires?|a debiter|a crediter))?(?! (?:client|fidelite|utilisateur))|(?:informations?|renseignements?|donnees|coordonnees|references?) (?:bancaires?|(?:de|du) (?:votre |vos )?(?:comptes?(?: bancaires?)?|banque)(?! (?:client|utilisateur|en ligne)))|specimens? de cheques?|(?:void(?:ed)? |blank |images? of (?:a |your )?)?che(?:ques?|ques? barre|ckbooks?|quebooks?|quiers?)(?! (?:cadeaux?|vacances?|dejeuner|repas|emploi|lire|culture))|voided checks?|banking (?:information|details|data)",
  card: "(?:numeros? a )?(?:16|seize|sixteen) (?:chiffres|digits?(?: (?:card )?numbers?)?)(?! (?:de |d |of |du |for )?(?:votre |vos |la |le |l |your |the )?(?:reference|colis|suivi|commande|parcel|tracking|order|dossier|contrat))|(?:ma|ta|sa|mes) cartes?(?= (?:bleue?s?|bancaires?|de (?:credit|debit)|a ete|est|et)|$|,)(?: (?:bleue?s?|bancaires?|de (?:credit|debit)))?|cartes? bleus?|(?<=(?:saved|stored|registered|added) )an? cards?|(?<=(?:enregistre|ajoute) )(?:une |de )?cartes?|(?:replacement|new|bank|my|saved|stored) cards?(?! (?:pins?|readers?|games?))|(?<=(?:address|name|email|phone|adresse|nom|telephone)(?: and| et|,)(?: the| la| your| my)? )(?:cards?|cartes?)(?=(?: details)?(?: (?:were|was|ont|a)|,|$))|cartes? (?:ayant servi|utilisees?|qui a servi|servant)(?: (?:de|a|au|pour))? \\w+|(?:page|formulaire) de paiement(?= (?:ont|a) ete)",
  idcard:
    "(?:(?:votre |ma |ta |your )?cartes? )?(?:e ?id|eid)(?: cards?)?|cartes? di?dentites?|(?:ma|ta|sa) cartes? (?:d )?identite",
  health:
    "(?:psychiatr\\w+|psycholog\\w+|psychother\\w+|counsell?ing|mental health|addictolog\\w+|therap(?:y|ist)) (?:sessions? )?(?:files?|notes?|records?|reports?|history|sessions?|assessments?|dossiers?)|(?:dossiers?|suivis?|comptes? rendus?|notes?|rapports?|bilans?) (?:de |du |d )?(?:votre |vos |l )?(?:psy\\w*|addictolog\\w+|therap\\w+|orthophon\\w+|medecins?(?: du travail)?|infirmi\\w+|kine\\w*|sante mentale|clsc)|dossiers? (?:au|a l|a la) (?:clsc|hopital|clinique|centre medical)|avis du medecin(?: du travail)?|examens? (?:sanguins?|medica\\w+|cliniques?|radiolog\\w+)|(?:notes?|records?) (?:of|from|about) (?:your )?(?:counsell?ing|therapy|psychiatr\\w+)(?: sessions?)?|motifs? de (?:vos |votre )?arrets? (?:de travail|maladie)",
  password: "(?:my |your |mon |ton )?(?:pw|pwd|pswd|psswd|mdps?)(?: s)?",
  wallet:
    "(?:phrases?|suites?|listes?|sequences?|seed phrases?|phrase) (?:de |of )?(?:(?:12|24|twelve|twenty four|douze|vingt quatre) (?:mots?|words?))(?: de (?:votre )?portefeuille)?|(?:12|24|twelve|twenty four) word (?:recovery |seed |secret )?phrases?",
  pin: "codes? (?:que |qu )(?:vous (?:avez )?|on )?(?:compose|tape|saisi)\\w*(?= au distributeur| sur le| pendant| lors|$)",
  session: "jetons? d authentification|authentication tokens?",
  tax: "(?:form )?(?:1040|w 2|w2)s?(?: forms?)?",
};
for (const [id, more] of Object.entries(everyday))
  synonyms[id] = synonyms[id] ? `${more}|${synonyms[id]}` : more;
/** From the second audit of 0.9. */
const shorter: Record<string, string> = {
  ssn: "(?:numeros?|numbers?) (?:de )?ss|ss (?:numbers?|numeros?)|matricules? nationa(?:l|ux)",
  bank: "(?:bank )?accts?(?: (?:numbers?|details|and (?:sort|routing) (?:codes?|numbers?)))?",
  card: "(?:visa|mastercard|amex|american express|maestro)(?: (?:cards?|debit|credit))? (?:numbers?|details)|(?:numeros? de )?cartes? (?:visa|mastercard|amex|maestro)",
  pin: "codes? (?:a |de )?(?:4|quatre) chiffres (?:de |du |d )?(?:votre |vos |la |ma )?(?:cartes?|cb)|(?:4|four) digit (?:card )?(?:codes?|pins?|numbers?) (?:of|for|to) (?:your |the )?cards?",
  identity: "pieces? di?dentites?",
  biometric: "(?:thumb|palm|hand|voice) ?prints?|retina(?:l)? scans?",
  health:
    "(?:lists? of |details of )(?:your )?(?:medications?|medicines|prescriptions)|(?:resultats?|tests?|examens?|donnees|rendez vous) (?:de |d |du )(?:votre )?depistages?|(?:cancer |health |hiv )?screening (?:results?|tests?|records?)|(?:therap|psych)\\w+ (?:s )?(?:notes?|records?|sessions?|files?)",
};
for (const [id, more] of Object.entries(shorter))
  synonyms[id] = synonyms[id] ? `${more}|${synonyms[id]}` : more;
