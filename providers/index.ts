import { catalogue, policyVersion } from "../remediation.ts";
import { hibp } from "./hibp.ts";
import { pwnedPasswords } from "./pwned-passwords.ts";
import type {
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
const local = { origin: null, enabled: true, licence: "MIT" } as const;
/** Official contacts bundled with the app. The authorities' feeds target
 * administrators, so no live alert feed is fetched. See docs/API_REGISTRY.md. */
export const advisories: AdvisoryProvider = {
  ...local,
  id: "official-contacts",
  name: "Official contacts",
  homepage: "https://17cyber.gouv.fr/",
  list: () => [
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
  ],
};
export const knowledge: RemediationKnowledgeProvider = {
  ...local,
  id: "afterleak-remediation",
  name: "AfterLeak",
  homepage: "https://github.com/enamont94/AfterLeak",
  version: policyVersion,
  size: catalogue.length,
};
