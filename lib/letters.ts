import type { Country } from "../remediation.ts";
import { laws } from "./law.ts";
import type { SituationId } from "./situation.ts";
/**
 * Draft letters. Nothing is sent. Placeholders stay visible until replaced.
 * The language, the applicable law and what is known are three separate inputs.
 */
/** French contractions: "de les articles" is "des articles". */
const of = (x: string) =>
  ("de " + x).replace(/^de les /, "des ").replace(/^de le /, "du ");
const to = (x: string) =>
  ("à " + x).replace(/^à les /, "aux ").replace(/^à le /, "au ");

export type LetterId = "access" | "erasure" | "bank" | "cnil";
export type Letter = {
  id: LetterId;
  title: string;
  when: string;
  subject: string;
  body: string;
};
/** A breach is only stated when the person has a source that states it. */
const known = (s: SituationId) => s === "reported" || s === "excluded";
export function allLetters(
  en: boolean,
  law: Country = "XX",
  situation: SituationId = "unclear",
  /** What the plan really holds: bank data confirmed, a notice to enclose. */
  facts: { bank: boolean; notice: boolean } = { bank: false, notice: false },
): Letter[] {
  const L = en ? 1 : 0;
  const t = (fr: string, eng: string) => (en ? eng : fr);
  const rule = laws[law];
  const event = known(situation)
    ? t(
        "J’ai été informé(e) le [DATE] d’une violation de données concernant votre organisme.",
        "On [DATE] I was informed of a data breach at your organization.",
      )
    : situation === "suspect"
      ? t(
          "J’ai reçu le [DATE] un message qui annonce une violation de données dans votre organisme. Je ne sais pas s’il vient de vous. Merci de me dire si vous l’avez envoyé.",
          "On [DATE] I received a message announcing a data breach at your organization. I do not know whether it came from you. Please tell me if you sent it.",
        )
      : t(
          "Je souhaite savoir si des données me concernant ont été touchées par un incident de sécurité dans votre organisme. Je n’ai pas de confirmation à ce jour.",
          "I would like to know whether data about me was affected by a security incident at your organization. I have no confirmation at this point.",
        );
  const reply = (deadline?: readonly [string, string]) =>
    deadline
      ? t(
          `Je vous remercie de me répondre ${deadline[0]}.`,
          `Please reply ${deadline[1]}.`,
        )
      : t(
          "Je vous remercie de me répondre rapidement, par écrit.",
          "Please reply promptly and in writing.",
        );
  const open = t("Madame, Monsieur,", "Dear Sir or Madam,");
  const close = t(
    "Veuillez agréer, Madame, Monsieur, mes salutations distinguées.\n\n[NOM ET PRÉNOM]\n[MOYEN DE CONTACT]",
    "Yours faithfully,\n\n[FULL NAME]\n[CONTACT DETAILS]",
  );
  const join = (...parts: (string | false | undefined)[]) =>
    parts.filter(Boolean).join("\n\n");
  const access = rule.access;
  const erasure = rule.erasure;
  const authority = rule.authority;
  return [
    {
      id: "access",
      title: t(
        "Demander quelles données sont touchées",
        "Ask which data was affected",
      ),
      when: t(
        "L’avis est vague, ou certaines données restent à préciser.",
        "The notice is vague or some data remains unclear.",
      ),
      subject: t(
        "Demande d’information sur mes données personnelles",
        "Request for information about my personal data",
      ),
      body: join(
        t(
          "À l’attention du responsable de la protection des données de [ORGANISME]",
          "To the person in charge of data protection at [ORGANIZATION]",
        ),
        open,
        event +
          t(
            " Mon compte ou dossier porte la référence [RÉFÉRENCE CLIENT].",
            " My account or file reference is [CUSTOMER REFERENCE].",
          ),
        access
          ? t(
              `En application ${of(access.basis[0])}, je vous demande une copie des données personnelles que vous détenez à mon sujet et la liste de leurs destinataires.`,
              `Under ${access.basis[1]}, please send me a copy of the personal data you hold about me and tell me to whom it was disclosed.`,
            )
          : t(
              "Pourriez-vous me dire quelles données personnelles vous détenez à mon sujet et à qui vous les avez transmises ?",
              "Could you tell me what personal data you hold about me and to whom you disclosed it?",
            ),
        t(
          `Merci aussi de m’indiquer :
- si des données me concernant ont été touchées, et lesquelles précisément ;
- la date et la nature de l’incident (consultation, copie, publication) ;
- la forme des mots de passe éventuellement concernés (en clair, chiffrés, hachés) ;
- les mesures prises et celles que vous me recommandez.`,
          `Please also tell me:
- whether data about me was affected, and exactly which data;
- the date and nature of the incident (viewed, copied, published);
- how any affected passwords were stored (plain text, encrypted, hashed);
- the measures you have taken and those you recommend to me.`,
        ),
        reply(access?.deadline),
        close,
      ),
    },
    {
      id: "erasure",
      title: t(
        "Demander l’effacement ou le retrait",
        "Request erasure or removal",
      ),
      when: t(
        "Vos données sont publiées, ou l’organisme n’a plus de raison de les garder. Une fuite ne suffit pas à elle seule.",
        "Your data is public, or the organization no longer needs it. A breach alone is not enough.",
      ),
      subject: t(
        "Demande d’effacement de données personnelles",
        "Request to erase personal data",
      ),
      body: join(
        t(
          "À l’attention de [ORGANISME OU SITE]",
          "To [ORGANIZATION OR WEBSITE]",
        ),
        open,
        erasure
          ? t(
              `En application ${of(erasure.basis[0])}, je vous demande d’effacer les données personnelles suivantes me concernant : [CATÉGORIES DE DONNÉES].`,
              `Under ${erasure.basis[1]}, please erase the following personal data about me: [DATA CATEGORIES].`,
            )
          : t(
              "Je vous demande d’effacer les données personnelles suivantes me concernant, ou de me dire pourquoi vous devez les conserver : [CATÉGORIES DE DONNÉES].",
              "Please erase the following personal data about me, or tell me why you must keep it: [DATA CATEGORIES].",
            ),
        t(
          "[SI PUBLICATION : elles sont accessibles à l’adresse suivante : ADRESSE DE LA PAGE]",
          "[IF PUBLISHED: it can be found at PAGE ADDRESS]",
        ),
        t(
          "Motif : [EXEMPLE : je ne suis plus client et ces données ne sont plus nécessaires].",
          "Reason: [EXAMPLE: I am no longer a customer and this data is no longer needed].",
        ),
        t(
          "Merci de me confirmer l’effacement et d’en informer ceux à qui vous les avez transmises. Si vous devez en garder une partie, précisez lesquelles et pour quelle obligation.",
          "Please confirm the erasure and inform those to whom you disclosed the data. If you must keep some of it, specify which data and under what obligation.",
        ),
        reply(erasure?.deadline),
        close,
      ),
    },
    {
      id: "bank",
      title: t(
        "Contester une opération bancaire",
        "Dispute a bank transaction",
      ),
      when:
        t(
          "Vous constatez un débit que vous n’avez pas autorisé. Appelez d’abord votre banque. Si un escroc vous a amené à valider le paiement, n’envoyez pas ce courrier tel quel : vos droits dépendent des faits. Racontez-les précisément à la banque, portez plainte et demandez conseil à une association de consommateurs. ",
          "You see a payment you did not authorize. Call your bank first. If a scammer led you to approve the payment, do not send this letter as it is: your rights depend on the facts. Describe them precisely to your bank, report it to the police and ask a consumer association for advice. ",
        ) + (rule.payment?.note ?? rule.paymentNote ?? ["", ""])[L],
      subject: t(
        "Contestation d’une opération non autorisée",
        "Dispute of an unauthorized transaction",
      ),
      body: join(
        t("À l’attention de [BANQUE]", "To [BANK]"),
        open,
        t(
          `Je constate sur mon compte [QUATRE DERNIERS CARACTÈRES SEULEMENT] l’opération suivante, que je n’ai pas autorisée :
- date : [DATE]
- montant : [MONTANT]
- bénéficiaire ou créancier : [NOM AFFICHÉ]`,
          `The following transaction on my account [LAST FOUR CHARACTERS ONLY] was not authorized by me:
- date: [DATE]
- amount: [AMOUNT]
- payee or creditor: [NAME SHOWN]`,
        ),
        rule.payment
          ? t(
              `En application ${of(rule.payment.basis[0])}, je vous demande de me rembourser cette opération au plus tard à la fin du premier jour ouvrable suivant ce signalement. Je vous demande aussi de bloquer tout nouveau débit de ce créancier.`,
              `Under ${rule.payment.basis[1]}, please refund this transaction at the latest by the end of the next business day. Please also block any further debit by this creditor.`,
            )
          : t(
              "Je vous demande de me rembourser cette opération selon les règles applicables à mon compte et de bloquer tout nouveau débit de ce créancier.",
              "Please refund this transaction under the rules that apply to my account and block any further debit by this creditor.",
            ),
        situation === "reported" &&
          facts.bank &&
          t(
            "[ORGANISME] a annoncé le [DATE] une violation de données qui concerne mes coordonnées bancaires.",
            "On [DATE], [ORGANIZATION] announced a data breach that involves my bank details.",
          ) +
            (facts.notice
              ? t(
                  " Je joins une copie de cet avis.",
                  " A copy of the notice is enclosed.",
                )
              : ""),
        t(
          "Merci de me confirmer par écrit la prise en compte de cette contestation.",
          "Please confirm in writing that this dispute has been registered.",
        ),
        close,
      ),
    },
    {
      id: "cnil",
      title: t(
        "Préparer une plainte à l’autorité",
        "Prepare a complaint to the regulator",
      ),
      when: authority
        ? authority.before[L]
        : t(
            "Cherchez l’autorité de protection des données du pays de l’organisme. Beaucoup demandent que vous lui ayez d’abord écrit.",
            "Look for the data protection authority of the organization’s country. Many expect you to have written to it first.",
          ),
      subject: t(
        "Éléments pour une plainte sur la protection des données",
        "Notes for a data protection complaint",
      ),
      body: join(
        t(
          `Organisme concerné : [ORGANISME]
Ce que je sais de l’incident : [${known(situation) ? "DATE ET SOURCE DE L’INFORMATION" : "SOUPÇON, MESSAGE REÇU, RÉPONSE DE L’ORGANISME"}]
Catégories de données concernées ou supposées : [CATÉGORIES]`,
          `Organization: [ORGANIZATION]
What I know about the incident: [${known(situation) ? "DATE AND SOURCE OF THE INFORMATION" : "SUSPICION, MESSAGE RECEIVED, REPLY FROM THE ORGANIZATION"}]
Affected or suspected data categories: [CATEGORIES]`,
        ),
        t(
          `Ma demande : le [DATE], j’ai demandé [ACCÈS / EFFACEMENT / PRÉCISIONS] par [E-MAIL / COURRIER].
Réponse reçue : [AUCUNE / RÉPONSE INCOMPLÈTE : PRÉCISER]`,
          `My request: on [DATE] I requested [ACCESS / ERASURE / DETAILS] by [EMAIL / LETTER].
Reply received: [NONE / INCOMPLETE: EXPLAIN]`,
        ),
        t(
          "Conséquences constatées : [EXEMPLE : appels frauduleux depuis le …, ou AUCUNE]",
          "Consequences observed: [EXAMPLE: fraudulent calls since …, or NONE]",
        ),
        t(
          "Pièces à joindre : avis reçu, copie de ma demande, preuve d’envoi, réponse éventuelle.",
          "Attachments: notice received, copy of my request, proof of sending, any reply.",
        ),
        authority
          ? t(
              `À adresser ${to(authority.name[0])} : ${authority.url}`,
              `File it with ${authority.name[1]}: ${authority.url}`,
            )
          : t(
              "À adresser à l’autorité de protection des données compétente : [NOM ET SITE DE L’AUTORITÉ]",
              "File it with the competent data protection authority: [NAME AND WEBSITE OF THE AUTHORITY]",
            ),
        t(
          "Une plainte pénale (police) est une démarche distincte.",
          "A police report is a separate step.",
        ),
      ),
    },
  ];
}
