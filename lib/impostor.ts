import { taxonomy } from "../taxonomy.ts";
/**
 * What a caller could quote to sound genuine. Keys and codes are left out:
 * nobody recites them, and the plan deals with them first.
 */
const mute = new Set(
  "password hash token session refresh apikey privatekey totp recovery passkey otp cvv pin question mac logs".split(
    " ",
  ),
);
export function quotable(en: boolean, ids: readonly string[]) {
  return taxonomy
    .filter((x) => ids.includes(x.id) && !mute.has(x.id))
    .map((x) => (en ? x.en : x.fr));
}
