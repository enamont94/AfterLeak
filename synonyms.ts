/**
 * Extra wordings per category, tried before the main pattern in taxonomy.ts.
 * Words that are ambiguous alone are only listed after a possessive.
 */
const your = "(?:votre|vos|your|child s|leur|their) ";
export const synonyms: Record<string, string> = {
  bank: "compte courant|checking account|current account|sort codes?",
  card: `${your}(?:carte|card|cartes|cards)(?! (?:vitale|d |de |grise|fidelite|loyalty))|pan complet|numero complet de (?:la )?carte`,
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
  jobtitle: `${your}(?:role|position|fonction|poste|metier|profession|occupation|job|grade)|fonctions?(?: occupee)?|(?:intitule |nom )?(?:de |du )poste|job (?:titles?|roles?|positions?)|positions?(?= )|occupations?|professions?|service d affectation|years of service|anciennete`,
  employeeid:
    "matricules?(?: (?:salarie|agent|interne))?|(?:staff|employee|personnel|payroll|badge) (?:numbers?|ids?|identifiers?)|numeros? (?:de )?(?:salarie|agent|badge|matricule)",
  evaluation:
    "(?:entretiens?|evaluations?)(?: (?:annue(?:l|ls|lle|lles)|professionnel(?:le)?s?|d evaluation))?|appraisals?|performance (?:files?|reviews?|ratings?|evaluations?|records?)|(?:disciplinary|personnel|hr) (?:files?|records?|actions?)|dossiers? (?:du personnel|disciplinaires?|rh)|sanctions? disciplinaires?|avertissements?",
  cv: "cvs?|curriculum(?: vitae)?|job applications?|application (?:forms?|files?|letters?)(?! fee)|candidatures?|lettres? de motivation|cover letters?|parcours professionnel|employment history",
  absences:
    "(?:sick|parental|annual|maternity|medical) leave(?: (?:dates?|records?))?|(?:arrets?|conges?) (?:de travail|maladie|maternite|paternite|parental|payes)|conges|absences?|leave (?:records?|dates?|balances?)|holiday records?",
  student:
    "(?:student|pupil) (?:numbers?|ids?|records?|files?)|(?:numeros? |cartes? )?(?:d )?(?:etudiant|eleve)s?(?: numbers?)|(?:numeros?|dossiers?|cartes?) (?:d )?(?:etudiants?|eleves?)|dossiers? (?:scolaires?|universitaires?|pedagogiques?)|ine|enrol?ment (?:records?|numbers?)|education(?:al)? records?|parcours scolaire",
  grades: `${your}(?:notes|marks|grades|results|resultats)|transcripts?|(?:exam|test|academic) (?:results|marks|grades|scores)|bulletins? (?:de notes|scolaires?|trimestriels?)|(?:releves?|moyennes?) (?:de )?notes?|notes (?:de (?:votre|l) (?:enfant|eleve)|obtenues|scolaires|d examen)|marks|grades|resultats (?:scolaires?|aux? examens?|d examens?)|report cards?|moyennes`,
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
