/** Draft letters. Nothing is sent. Placeholders stay visible until replaced. */
export type LetterId = "access" | "erasure" | "bank" | "cnil";
export type Letter = {
  id: LetterId;
  title: string;
  when: string;
  subject: string;
  body: string;
  source: string;
};
type Texts = Omit<Letter, "id" | "source">;
const letters: Record<LetterId, { source: string; fr: Texts; en: Texts }> = {
  access: {
    source: "https://www.cnil.fr/fr/modele/courrier/exercer-son-droit-dacces",
    fr: {
      title: "Demander quelles données sont touchées",
      when: "L’avis est vague, ou certaines données restent à préciser.",
      subject:
        "Violation de données — demande d’accès et d’information (article 15 du RGPD)",
      body: `À l’attention du délégué à la protection des données de [ORGANISME]

Madame, Monsieur,

J’ai été informé(e) le [DATE] d’une violation de données concernant votre organisme. Mon compte ou dossier porte la référence [RÉFÉRENCE CLIENT].

En application de l’article 15 du règlement (UE) 2016/679 (RGPD), je vous demande une copie des données personnelles que vous détenez à mon sujet et la liste de leurs destinataires.

En lien avec cette violation, je vous remercie aussi de m’indiquer :
- si mes données personnelles ont été touchées et lesquelles précisément ;
- la date de l’incident et sa nature (consultation, copie, publication) ;
- la forme des mots de passe éventuellement concernés (en clair, chiffrés, hachés) ;
- les mesures prises et celles que vous me recommandez.

Je vous remercie de me répondre dans les meilleurs délais et au plus tard un mois après réception (article 12.3 du RGPD).

Veuillez agréer, Madame, Monsieur, mes salutations distinguées.

[NOM ET PRÉNOM]
[MOYEN DE CONTACT]`,
    },
    en: {
      title: "Ask which data was affected",
      when: "The notice is vague or some data remains unclear.",
      subject:
        "Personal data breach — access and information request (GDPR Article 15)",
      body: `To the Data Protection Officer of [ORGANIZATION]

Dear Sir or Madam,

On [DATE] I learned of a personal data breach at your organization. My account or file reference is [CUSTOMER REFERENCE].

Under Article 15 of Regulation (EU) 2016/679 (GDPR), please send me a copy of the personal data you hold about me and the list of its recipients.

Regarding this breach, please also tell me:
- whether my personal data was affected, and exactly which data;
- the date and nature of the incident (viewed, copied, published);
- how any affected passwords were stored (plain text, encrypted, hashed);
- the measures you have taken and those you recommend to me.

Please reply without undue delay and within one month of receipt (Article 12(3) GDPR).

Yours faithfully,

[FULL NAME]
[CONTACT DETAILS]`,
    },
  },
  erasure: {
    source:
      "https://www.cnil.fr/fr/modele/courrier/supprimer-des-donnees-personnelles",
    fr: {
      title: "Demander l’effacement ou le retrait",
      when: "Vos données sont publiées, ou l’organisme n’a plus de raison de les garder.",
      subject:
        "Demande d’effacement de données personnelles (article 17 du RGPD)",
      body: `À l’attention de [ORGANISME OU SITE]

Madame, Monsieur,

En application de l’article 17 du règlement (UE) 2016/679, je vous demande d’effacer les données personnelles suivantes me concernant : [CATÉGORIES DE DONNÉES].

[SI PUBLICATION : elles sont accessibles à l’adresse suivante : ADRESSE DE LA PAGE]

Motif (article 17.1) : [EXEMPLE : je ne suis plus client et ces données ne sont plus nécessaires ; elles sont publiées de façon illicite].

Merci de me confirmer l’effacement et d’en informer les destinataires auxquels vous les avez transmises (article 19). Si vous estimez devoir en conserver une partie, précisez lesquelles et pour quelle obligation.

Je vous remercie de me répondre au plus tard un mois après réception (article 12.3).

Veuillez agréer, Madame, Monsieur, mes salutations distinguées.

[NOM ET PRÉNOM]
[MOYEN DE CONTACT]`,
    },
    en: {
      title: "Request erasure or removal",
      when: "Your data is public, or the organization no longer needs it.",
      subject: "Request for erasure of personal data (GDPR Article 17)",
      body: `To [ORGANIZATION OR WEBSITE]

Dear Sir or Madam,

Under Article 17 of Regulation (EU) 2016/679, please erase the following personal data about me: [DATA CATEGORIES].

[IF PUBLISHED: it can be found at PAGE ADDRESS]

Reason (Article 17(1)): [EXAMPLE: I am no longer a customer and this data is no longer needed; it was published unlawfully].

Please confirm the erasure and inform any recipients to whom you disclosed it (Article 19). If you believe you must keep some of it, specify which data and under what obligation.

A reply is due within one month.

Yours faithfully,

[FULL NAME]
[CONTACT DETAILS]`,
    },
  },
  bank: {
    source:
      "https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/prelevements-bancaires-comment-vous-opposer-des-prelevements-indus",
    fr: {
      title: "Contester une opération bancaire",
      when: "Vous constatez un prélèvement ou un paiement non autorisé. Appelez d’abord votre banque.",
      subject: "Contestation d’une opération non autorisée",
      body: `À l’attention de [BANQUE]

Madame, Monsieur,

Je constate sur mon compte [QUATRE DERNIERS CARACTÈRES SEULEMENT] l’opération suivante, que je n’ai pas autorisée :
- date : [DATE]
- montant : [MONTANT]
- bénéficiaire ou créancier : [NOM AFFICHÉ]

Conformément aux articles L. 133-18 et L. 133-24 du code monétaire et financier, je vous demande de me rembourser cette opération immédiatement, au plus tard à la fin du premier jour ouvrable suivant ce signalement, et de bloquer tout nouveau prélèvement de ce créancier.

Mes coordonnées ont été concernées par une violation de données annoncée le [DATE] par [ORGANISME]. Je joins une copie de cet avis.

Merci de me confirmer la prise en compte de cette contestation.

Veuillez agréer, Madame, Monsieur, mes salutations distinguées.

[NOM ET PRÉNOM]`,
    },
    en: {
      title: "Dispute a bank transaction",
      when: "You see an unauthorized debit or payment. Call your bank first.",
      subject: "Dispute of an unauthorized transaction",
      body: `To [BANK]

Dear Sir or Madam,

The following transaction on my account [LAST FOUR CHARACTERS ONLY] was not authorized by me:
- date: [DATE]
- amount: [AMOUNT]
- payee or creditor: [NAME SHOWN]

Please refund it under the applicable payment services rules (in France, Articles L. 133-18 and L. 133-24 of the Monetary and Financial Code) and block any further debit by this creditor.

My details were involved in a data breach announced on [DATE] by [ORGANIZATION]. A copy of the notice is enclosed.

Please confirm that this dispute has been registered.

Yours faithfully,

[FULL NAME]`,
    },
  },
  cnil: {
    source: "https://www.cnil.fr/fr/plaintes",
    fr: {
      title: "Préparer une plainte à la CNIL",
      when: "L’organisme n’a pas répondu à votre demande après un mois, ou il protège mal vos données. Dans ce second cas, inutile d’attendre.",
      subject: "Éléments pour une plainte en ligne auprès de la CNIL",
      body: `Organisme concerné : [ORGANISME]
Date à laquelle j’ai appris la violation : [DATE]
Catégories de données concernées : [CATÉGORIES]

Ma demande : le [DATE], j’ai demandé [ACCÈS / EFFACEMENT / PRÉCISIONS] par [E-MAIL / COURRIER].
Réponse reçue : [AUCUNE APRÈS UN MOIS / RÉPONSE INCOMPLÈTE : PRÉCISER]

Conséquences constatées : [EXEMPLE : appels frauduleux depuis le …]

Pièces à joindre : avis de violation, copie de ma demande, preuve d’envoi, réponse éventuelle.

La plainte se dépose sur le site cnil.fr. Une plainte pénale (police, gendarmerie) est une démarche distincte.`,
    },
    en: {
      title: "Prepare a complaint to the regulator",
      when: "The organization has not replied to your request after one month, or it protects data poorly. In the second case, there is no need to wait.",
      subject: "Notes for a data protection complaint",
      body: `Organization: [ORGANIZATION]
Date I learned of the breach: [DATE]
Affected data categories: [CATEGORIES]

My request: on [DATE] I requested [ACCESS / ERASURE / DETAILS] by [EMAIL / LETTER].
Reply received: [NONE AFTER ONE MONTH / INCOMPLETE: EXPLAIN]

Consequences observed: [EXAMPLE: fraudulent calls since …]

Attachments: breach notice, copy of my request, proof of sending, any reply.

File it with your data protection authority (in France, cnil.fr). A police report is a separate step.`,
    },
  },
};
export function allLetters(en: boolean): Letter[] {
  return (Object.keys(letters) as LetterId[]).map((id) => ({
    id,
    source: letters[id].source,
    ...letters[id][en ? "en" : "fr"],
  }));
}
