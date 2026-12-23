/** What each category covers, shown on the review screen and in docs/TAXONOMY.md. */
export const definitions: Record<string, readonly [fr: string, en: string]> = {
  bank: [
    "Compte, relevé ou RIB, sans précision.",
    "Account, statement or bank details, unspecified.",
  ],
  iban: [
    "Numéro international de compte.",
    "International bank account number.",
  ],
  bic: [
    "Code qui identifie la banque, pas le client.",
    "Code that identifies the bank, not the customer.",
  ],
  card: [
    "Numéro complet d’une carte de paiement.",
    "Full number of a payment card.",
  ],
  cardpartial: [
    "Quelques chiffres seulement : ils ne permettent pas de payer.",
    "Only a few digits: they cannot be used to pay.",
  ],
  cvv: [
    "Les trois ou quatre chiffres de sécurité de la carte.",
    "The card’s three or four security digits.",
  ],
  expiry: [
    "Date de fin de validité de la carte.",
    "Date on which the card expires.",
  ],
  income: [
    "Salaire, revenus ou patrimoine déclarés.",
    "Salary, income or declared assets.",
  ],
  password: [
    "Mot de passe lisible, ou sans précision sur sa forme.",
    "Password that is readable, or whose form is not stated.",
  ],
  hash: [
    "Version transformée du mot de passe, parfois possible à retrouver.",
    "Transformed version of the password, which can sometimes be recovered.",
  ],
  username: [
    "Nom de compte ou pseudonyme servant à se connecter.",
    "Account name or handle used to sign in.",
  ],
  session: [
    "Connexion déjà ouverte ou cookie qui la garde ouverte.",
    "A sign-in already open, or the cookie that keeps it open.",
  ],
  token: [
    "Clé temporaire qui donne accès à un compte sans mot de passe.",
    "Temporary key that gives access to an account without a password.",
  ],
  question: [
    "Question secrète et sa réponse, utilisées pour récupérer un compte.",
    "Security question and answer used to recover an account.",
  ],
  name: ["Nom de famille ou nom complet.", "Surname or full name."],
  firstname: ["Prénom seul.", "First name only."],
  birthdate: [
    "Jour, mois et année de naissance.",
    "Day, month and year of birth.",
  ],
  birthplace: ["Ville ou pays de naissance.", "Town or country of birth."],
  address: ["Adresse du domicile.", "Home address."],
  nationality: ["Nationalité ou citoyenneté.", "Nationality or citizenship."],
  idcard: [
    "Carte nationale d’identité, numéro ou copie.",
    "National identity card, number or copy.",
  ],
  passport: ["Passeport, numéro ou copie.", "Passport, number or copy."],
  licence: [
    "Permis de conduire, numéro ou copie.",
    "Driving licence, number or copy.",
  ],
  proof: [
    "Facture, quittance ou bail prouvant l’adresse.",
    "Bill, receipt or lease that proves the address.",
  ],
  signature: [
    "Image de la signature manuscrite.",
    "Image of the handwritten signature.",
  ],
  identity: [
    "Pièce ou données d’identité, sans précision.",
    "Identity document or details, unspecified.",
  ],
  ssn: [
    "Numéro de sécurité sociale ou équivalent national.",
    "Social security number or national equivalent.",
  ],
  health: [
    "Diagnostic, résultats, dossier ou antécédents.",
    "Diagnosis, results, records or history.",
  ],
  prescription: [
    "Ordonnances et médicaments prescrits.",
    "Prescriptions and prescribed medicines.",
  ],
  insurance: [
    "Régime de base ou assurance santé, et numéro d’assuré.",
    "Health insurance and member number.",
  ],
  mutual: ["Complémentaire santé et garanties.", "Supplementary health cover."],
  phone: ["Numéro de téléphone fixe ou mobile.", "Landline or mobile number."],
  email: ["Adresse de messagerie.", "Email address."],
  ip: [
    "Adresse qui identifie une connexion à Internet.",
    "Address that identifies an internet connection.",
  ],
  history: [
    "Pages consultées ou recherches effectuées.",
    "Pages viewed or searches made.",
  ],
  location: [
    "Position ou trajets enregistrés.",
    "Recorded position or journeys.",
  ],
  device: [
    "Numéro propre à un téléphone, un ordinateur ou un appareil.",
    "Number specific to a phone, computer or device.",
  ],
  messages: [
    "Contenu de messages, courriels ou conversations privées.",
    "Content of private messages, emails or conversations.",
  ],
  employer: [
    "Nom de l’entreprise ou de l’administration qui vous emploie.",
    "Name of the organization that employs you.",
  ],
  payslip: ["Fiches de paie et leurs montants.", "Payslips and their amounts."],
  contract: [
    "Contrat, police ou bail et ses informations.",
    "Contract, policy or lease and its details.",
  ],
  workaddress: ["Adresse du lieu de travail.", "Address of the workplace."],
  intimate: [
    "Vie sexuelle, opinions, religion, origine ou syndicat.",
    "Sex life, beliefs, religion, origin or union membership.",
  ],
  biometric: [
    "Empreinte digitale, visage, iris ou voix servant à vous reconnaître.",
    "Fingerprint, face, iris or voice used to recognize you.",
  ],
  family: [
    "Situation familiale, enfants ou proches.",
    "Marital status, children or relatives.",
  ],
  tax: ["Numéro fiscal ou déclaration.", "Tax number or return."],
  otp: [
    "Code reçu pour une seule connexion. Il expire vite.",
    "Code received for a single sign-in. It expires quickly.",
  ],
  totp: [
    "Clé durable qui fabrique les codes de l’application d’authentification.",
    "Lasting key that generates the codes in an authenticator app.",
  ],
  recovery: [
    "Codes de secours pour entrer sans second facteur. Ils restent valables.",
    "Backup codes to get in without the second factor. They stay valid.",
  ],
  passkey: [
    "Clé enregistrée sur un appareil pour se connecter sans mot de passe.",
    "Key stored on a device to sign in without a password.",
  ],
  privatekey: [
    "Clé secrète de chiffrement ou d’accès, par exemple SSH.",
    "Secret encryption or access key, for example SSH.",
  ],
  apikey: [
    "Clé qui laisse un programme agir en votre nom.",
    "Key that lets a program act on your behalf.",
  ],
  refresh: [
    "Jeton durable qui recrée des accès sans mot de passe.",
    "Lasting token that creates new access without a password.",
  ],
  pin: [
    "Code secret court d’une carte, d’un téléphone ou d’un compte.",
    "Short secret code for a card, phone or account.",
  ],
  transactions: [
    "Paiements, virements et retraits.",
    "Payments, transfers and withdrawals.",
  ],
  balance: ["Montant présent sur un compte.", "Amount held in an account."],
  loan: ["Prêts, crédits et dettes.", "Loans, credit and debts."],
  creditscore: ["Note ou dossier de solvabilité.", "Credit rating or file."],
  savings: [
    "Épargne, placements et retraite.",
    "Savings, investments and pensions.",
  ],
  wallet: [
    "Portefeuille de cryptomonnaies ou phrase qui le contrôle.",
    "Cryptocurrency wallet or the phrase that controls it.",
  ],
  invoice: ["Factures et devis.", "Invoices and quotes."],
  benefits: [
    "Allocations, aides et bourses.",
    "Benefits, grants and allowances.",
  ],
  gender: ["Sexe, genre ou civilité.", "Sex, gender or title."],
  photo: ["Photo ou portrait de vous.", "Photo or portrait of you."],
  residence: [
    "Titre de séjour, visa ou permis de travail.",
    "Residence permit, visa or work permit.",
  ],
  birthcert: [
    "Acte de naissance, de mariage ou livret de famille.",
    "Birth or marriage certificate.",
  ],
  vehicle: [
    "Plaque, carte grise ou modèle de véhicule.",
    "Number plate, registration or vehicle model.",
  ],
  contacts: [
    "Noms et numéros de vos contacts.",
    "Names and numbers of your contacts.",
  ],
  social: [
    "Profil ou compte lié sur un réseau social.",
    "Profile or linked account on a social network.",
  ],
  emergency: [
    "Personne à prévenir en cas d’urgence.",
    "Person to reach in an emergency.",
  ],
  genetic: [
    "Tests ADN et résultats génétiques.",
    "DNA tests and genetic results.",
  ],
  disability: [
    "Handicap, invalidité ou aménagements.",
    "Disability or adjustments.",
  ],
  appointments: [
    "Dates de consultations et de rendez-vous.",
    "Dates of visits and appointments.",
  ],
  jobtitle: ["Poste, fonction ou métier.", "Position, role or occupation."],
  employeeid: ["Matricule ou numéro de badge.", "Staff or badge number."],
  evaluation: [
    "Entretiens, évaluations ou sanctions au travail.",
    "Appraisals, reviews or disciplinary records.",
  ],
  cv: ["CV, lettre et candidature.", "CV, cover letter and application."],
  absences: ["Congés, arrêts et absences.", "Leave, sick leave and absences."],
  student: [
    "Dossier ou numéro d’élève ou d’étudiant.",
    "Student record or number.",
  ],
  grades: ["Notes, bulletins et diplômes.", "Marks, transcripts and results."],
  mac: [
    "Adresse matérielle d’une carte réseau.",
    "Hardware address of a network card.",
  ],
  software: [
    "Navigateur, système et versions utilisées.",
    "Browser, system and versions used.",
  ],
  logs: ["Dates et heures de connexion.", "Dates and times of sign-in."],
  purchases: ["Commandes et articles achetés.", "Orders and items bought."],
  preferences: [
    "Goûts, centres d’intérêt et profil publicitaire.",
    "Tastes, interests and advertising profile.",
  ],
  calls: [
    "Numéros appelés, dates et durées, sans le contenu.",
    "Numbers called, dates and durations, without the content.",
  ],
  travel: ["Vols, séjours et réservations.", "Flights, stays and bookings."],
  recordings: [
    "Appels enregistrés, vidéos ou images de caméra.",
    "Recorded calls, videos or camera images.",
  ],
  customerid: [
    "Numéro de client, d’abonné ou d’adhérent.",
    "Customer, subscriber or member number.",
  ],
  loyalty: [
    "Carte, points et avantages de fidélité.",
    "Loyalty card, points and rewards.",
  ],
  support: [
    "Demandes et réclamations envoyées au service client.",
    "Requests and complaints sent to customer service.",
  ],
  claim: [
    "Dossiers de sinistre et indemnisations.",
    "Insurance claims and settlements.",
  ],
  judicial: [
    "Casier, condamnations et procédures.",
    "Criminal record, convictions and proceedings.",
  ],
};
