// Match mentions only. Users confirm scope before any advice is selected.
export const rules = [
  [
    /\b(iban|rib|bic|cartes? (?:de (?:credit|paiement)|bancaires?)|bank(?:ing)? (?:details|accounts?)|(?:credit|debit|payment) cards?|(?:coordonnees|donnees|informations|comptes?) bancaires?)\b/,
    "Banque et carte",
    "Bank and card",
    "Contactez votre banque via son application ou le numéro officiel. Vérifiez les opérations et signalez immédiatement tout débit inconnu. Si les données de carte sont exposées, demandez une opposition.",
    "Contact your bank through its app or official number. Check transactions and report unknown charges immediately. If card details leaked, ask to block the card.",
  ],
  [
    /\b(mots? de passe|passwords?|passcodes?|credentials|identifiants? de connexion)\b/,
    "Mots de passe",
    "Passwords",
    "Depuis le site officiel, changez le mot de passe exposé et tous ceux qui le réutilisent. Choisissez un mot de passe unique par compte.",
    "Open the official site directly. Replace the exposed password everywhere you reused it with a unique one for each account.",
  ],
  [
    /\b(sessions?|tokens?|jetons?|passwords?|mots? de passe|credentials|identifiants? de connexion)\b/,
    "Accès au compte",
    "Account access",
    "Fermez les sessions ouvertes sur les autres appareils. Vérifiez les coordonnées de récupération et activez la double authentification.",
    "Sign out other devices. Check recovery details and enable two-factor authentication.",
  ],
  [
    /\b(passeports?|passports?|cni|identite|identity|ssn|nir|securite sociale|social security|date[s]? (?:de naissance|of birth)|birth ?dates?|id cards?|permis de conduire)\b/,
    "Identité",
    "Identity",
    "Conservez la notification en lieu sûr. Surveillez les ouvertures de compte à votre nom. En cas d’usurpation, rassemblez les preuves et contactez les autorités.",
    "Keep the notice safe. Watch for accounts opened in your name. If your identity is misused, collect evidence and contact local authorities.",
  ],
  [
    /\b(sante|medica\w*|health\w*|diagnos\w*)\b/,
    "Santé",
    "Health",
    "Contactez l’organisme de santé par un canal connu pour préciser les dossiers concernés. Vérifiez vos relevés de soins.",
    "Ask your provider through a known channel which records were affected. Check your healthcare statements.",
  ],
  [
    /\b(telephones?|mobiles?|phones?|sms|portables?)\b/,
    "Téléphone",
    "Phone",
    "Si votre ligne cesse soudain de fonctionner, contactez votre opérateur depuis une autre ligne pour vérifier un éventuel changement de SIM.",
    "If service suddenly stops, call your carrier from another phone to check for a SIM swap.",
  ],
  [
    /\b(e[ -]?mails?|courriels?|mails?|adresses?|addresses?|noms?|names?|prenoms?)\b/,
    "Nom et coordonnées",
    "Name and contact details",
    "Méfiez-vous des messages personnalisés. Ne communiquez aucun code reçu par SMS à un interlocuteur qui vous sollicite.",
    "Watch for targeted messages. Never share a verification code with an unsolicited caller.",
  ],
] as const;
export function detect(input: string) {
  const clean = input
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ");
  return rules.flatMap(([pattern], i) => (pattern.test(clean) ? [i] : []));
}
