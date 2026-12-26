import type { Purpose } from "../remediation.ts";
/**
 * What the plan rests on, in one word and three short answers. Shown on the
 * plan, in the PDF, in shared text and used by the letters, so that a guess is
 * never presented as a fact anywhere.
 */
export type SituationId =
  | "prevention"
  | "password"
  | "suspect"
  | "reported"
  | "possible"
  | "conflicting"
  | "unclear"
  | "excluded";
export type Known = {
  purpose: Purpose;
  suspect: boolean;
  confirmed: string[];
  possible: string[];
  conflicting: string[];
  excluded: string[];
  unknown: string[];
  /** The person does not know whether other data was affected. */
  unsure?: boolean;
};
export function situationOf(k: Known): SituationId {
  if (k.purpose !== "incident") return k.purpose;
  // Whatever a suspicious message claims is not established.
  if (k.suspect) return "suspect";
  if (k.confirmed.length) return "reported";
  if (k.conflicting.length) return "conflicting";
  if (k.possible.length) return "possible";
  if (k.unknown.length || k.unsure || !k.excluded.length) return "unclear";
  return "excluded";
}
type Pair = readonly [fr: string, en: string];
export const situations: Record<
  SituationId,
  { name: Pair; happened: Pair; means: Pair }
> = {
  prevention: {
    name: ["Prévention", "Prevention"],
    happened: [
      "Aucune fuite n’est signalée. Vous voulez protéger vos données.",
      "No breach is reported. You want to protect your data.",
    ],
    means: [
      "Rien n’indique que vous êtes victime. Ces actions limitent les dégâts si une fuite survient un jour.",
      "Nothing suggests you are a victim. These actions limit the damage if a breach ever happens.",
    ],
  },
  password: {
    name: ["Mot de passe connu", "Known password"],
    happened: [
      "Ce mot de passe figure dans une liste publique de mots de passe déjà fuités.",
      "This password is on a public list of passwords that leaked before.",
    ],
    means: [
      "Il est à remplacer. Cela ne prouve pas qu’un de vos comptes a été ouvert : une autre personne a pu choisir le même.",
      "It needs replacing. This does not prove that any of your accounts was opened: someone else may have chosen the same one.",
    ],
  },
  suspect: {
    name: ["Message suspect", "Suspicious message"],
    happened: [
      "Vous avez reçu un message qui présente des signes d’arnaque.",
      "You received a message that shows signs of a scam.",
    ],
    means: [
      "La fuite qu’il annonce n’est pas établie. Vérifiez auprès de l’organisme avant de faire ce que dit le message.",
      "The breach it announces is not established. Check with the organization before doing what the message says.",
    ],
  },
  reported: {
    name: ["Fuite annoncée", "Leak reported"],
    happened: [
      "La source que vous avez indiquée déclare que des données vous concernant ont été exposées.",
      "The source you gave states that data about you was exposed.",
    ],
    means: [
      "AfterLeak reprend cette déclaration sans l’avoir vérifiée. Agissez comme si elle était exacte.",
      "AfterLeak repeats this statement without having verified it. Act as if it were accurate.",
    ],
  },
  possible: {
    name: ["Fuite possible", "Possible leak"],
    happened: [
      "Des données vous concernant ont peut-être été exposées. Rien ne le confirme.",
      "Data about you may have been exposed. Nothing confirms it.",
    ],
    means: [
      "Prenez les précautions simples et demandez une réponse claire à l’organisme.",
      "Take the simple precautions and ask the organization for a clear answer.",
    ],
  },
  conflicting: {
    name: ["Informations contradictoires", "Conflicting information"],
    happened: [
      "La source dit à la fois que des données sont touchées et qu’elles ne le sont pas.",
      "The source says both that some data was affected and that it was not.",
    ],
    means: [
      "Par prudence, le plan les traite comme possibles. Demandez à l’organisme de trancher.",
      "To be safe, the plan treats them as possible. Ask the organization to settle it.",
    ],
  },
  unclear: {
    name: ["Informations insuffisantes", "Not enough information"],
    happened: [
      "Aucune donnée vous concernant n’est clairement annoncée comme touchée.",
      "No data about you is clearly reported as affected.",
    ],
    means: [
      "Demandez à l’organisme si vos données sont concernées, et lesquelles. Si le message parle d’une connexion, d’un renouvellement ou de conditions d’utilisation, ce n’est peut-être pas un avis de fuite.",
      "Ask the organization whether your data is concerned, and which. If the message is about a sign-in, a renewal or terms of use, it may not be a breach notice.",
    ],
  },
  excluded: {
    name: ["Aucune donnée retenue", "No data kept"],
    happened: [
      "Vous avez indiqué que les données examinées ne sont pas touchées.",
      "You indicated that the data reviewed was not affected.",
    ],
    means: [
      "AfterLeak ne peut pas le vérifier. En cas de doute, relisez votre message ou demandez à l’organisme. D’autres données peuvent être concernées : surveillez les nouvelles de l’organisme.",
      "AfterLeak cannot verify this. If in doubt, reread your message or ask the organization. Other data may be affected: watch for updates from the organization.",
    ],
  },
};
/** Said wherever the situation is: on the plan, in the PDF and in the text. */
export const notSure: Pair = [
  "Vous ne savez pas si d’autres données sont touchées. Le plan peut donc être incomplet : posez la question à l’organisme.",
  "You do not know whether other data was affected. The plan may therefore be incomplete: ask the organization.",
];
