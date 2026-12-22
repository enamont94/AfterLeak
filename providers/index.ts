import { catalogue, policyVersion } from "../remediation.ts";
import { hibp } from "./hibp.ts";
import { pwnedPasswords } from "./pwned-passwords.ts";
import type {
  Advisory,
  AdvisoryProvider,
  RemediationKnowledgeProvider,
} from "./types.ts";
export * from "./types.ts";
// Build-time switches: VITE_DISABLE_HIBP=1, VITE_DISABLE_PWNED_PASSWORDS=1.
const env: Record<string, string | undefined> =
  (import.meta as { env?: Record<string, string> }).env ?? {};
export const breaches = hibp(env.VITE_DISABLE_HIBP !== "1");
export const passwords = pwnedPasswords(
  env.VITE_DISABLE_PWNED_PASSWORDS !== "1",
);
const french = [
  {
    id: "17cyber",
    name: "17Cyber",
    url: "https://17cyber.gouv.fr/",
    purpose: [
      "Victime d’une fraude ou d’un piratage : diagnostic et échange avec un policier ou un gendarme.",
      "Victim of fraud or hacking in France: assessment and chat with police.",
    ],
  },
  {
    id: "acyma",
    name: "Cybermalveillance.gouv.fr",
    url: "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/que-faire-en-cas-de-fuite-de-donnees-personnelles",
    purpose: [
      "Fiche réflexe officielle en cas de fuite de données.",
      "Official French guidance after a data breach.",
    ],
  },
  {
    id: "cnil",
    name: "CNIL",
    url: "https://www.cnil.fr/fr/plaintes",
    purpose: [
      "L’organisme ne répond pas ou protège mal vos données.",
      "The organization does not reply or protects your data poorly.",
    ],
  },
] satisfies Advisory[];
const american = [
  {
    id: "identitytheft",
    name: "IdentityTheft.gov",
    url: "https://www.identitytheft.gov/databreach",
    purpose: [
      "Étapes officielles américaines selon les données exposées.",
      "Official US steps for each type of exposed data, and a recovery plan.",
    ],
  },
  {
    id: "ftc",
    name: "ReportFraud.ftc.gov",
    url: "https://reportfraud.ftc.gov/",
    purpose: [
      "Signaler une arnaque aux États-Unis.",
      "Report a scam to the US Federal Trade Commission.",
    ],
  },
] satisfies Advisory[];
const general = [
  {
    id: "edpb",
    name: "European Data Protection Board",
    url: "https://www.edpb.europa.eu/about-edpb/about-edpb/members_en",
    purpose: [
      "Trouver l’autorité de protection des données de votre pays européen.",
      "Find the data protection authority of your European country.",
    ],
  },
] satisfies Advisory[];
const local = { origin: null, enabled: true, licence: "MIT" } as const;
/** Official contacts bundled with the app. The authorities' feeds target
 * administrators, so no live alert feed is fetched. See docs/API_REGISTRY.md. */
export const advisories: AdvisoryProvider = {
  ...local,
  id: "official-contacts",
  name: "Official contacts",
  homepage: "https://17cyber.gouv.fr/",
  list: (country) =>
    country === "US" ? american : country === "FR" ? french : general,
};
export const knowledge: RemediationKnowledgeProvider = {
  ...local,
  id: "afterleak-remediation",
  name: "AfterLeak",
  homepage: "https://github.com/enamont94/AfterLeak",
  version: policyVersion,
  size: catalogue.length,
};
