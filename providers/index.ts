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
// Read one by one: naming the whole object would publish every VITE_ variable.
export const breaches = hibp(import.meta.env?.VITE_DISABLE_HIBP !== "1");
export const passwords = pwnedPasswords(
  import.meta.env?.VITE_DISABLE_PWNED_PASSWORDS !== "1",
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
const british = [
  {
    id: "ico",
    name: "ICO",
    url: "https://ico.org.uk/make-a-complaint/",
    purpose: [
      "Autorité britannique de protection des données. Écrivez d’abord à l’organisme.",
      "UK data protection regulator. Complain to the organization first.",
    ],
  },
  {
    id: "ncsc",
    name: "NCSC",
    url: "https://www.ncsc.gov.uk/collection/phishing-scams",
    purpose: [
      "Signaler un message suspect au Royaume-Uni.",
      "Report a suspicious message in the UK.",
    ],
  },
] satisfies Advisory[];
const canadian = [
  {
    id: "cafc",
    name: "Canadian Anti-Fraud Centre",
    url: "https://antifraudcentre-centreantifraude.ca/",
    purpose: ["Signaler une fraude au Canada.", "Report fraud in Canada."],
  },
  {
    id: "opc",
    name: "Office of the Privacy Commissioner of Canada",
    url: "https://www.priv.gc.ca/en/report-a-concern/",
    purpose: [
      "Autorité fédérale de la vie privée. Au Québec : Commission d’accès à l’information.",
      "Federal privacy regulator. In Quebec: Commission d’accès à l’information.",
    ],
  },
] satisfies Advisory[];
const swiss = [
  {
    id: "bacs",
    name: "BACS / NCSC",
    url: "https://www.report.ncsc.admin.ch/",
    purpose: [
      "Signaler un cyberincident ou une arnaque en Suisse.",
      "Report a cyber incident or scam in Switzerland.",
    ],
  },
  {
    id: "edoeb",
    name: "PFPDT / FDPIC",
    url: "https://www.edoeb.admin.ch/",
    purpose: [
      "Autorité suisse de protection des données.",
      "Swiss data protection authority.",
    ],
  },
] satisfies Advisory[];
const byCountry: Partial<Record<string, Advisory[]>> = {
  FR: french,
  US: american,
  UK: british,
  CA: canadian,
  CH: swiss,
  EU: general,
};
const local = { origin: null, enabled: true, licence: "MIT" } as const;
/** Official contacts bundled with the app. The authorities' feeds target
 * administrators, so no live alert feed is fetched. See docs/API_REGISTRY.md. */
export const advisories: AdvisoryProvider = {
  ...local,
  id: "official-contacts",
  name: "Official contacts",
  homepage: "https://17cyber.gouv.fr/",
  // Elsewhere, naming an authority would be a guess.
  list: (country) => byCountry[country] ?? [],
};
export const knowledge: RemediationKnowledgeProvider = {
  ...local,
  id: "afterleak-remediation",
  name: "AfterLeak",
  homepage: "https://github.com/enamont94/AfterLeak",
  version: policyVersion,
  size: catalogue.length,
};
