import { get, limiter } from "./http.ts";
import type { PasswordExposureProvider, Result } from "./types.ts";
export async function sha1(password: string) {
  const digest = await crypto.subtle.digest(
    "SHA-1",
    new TextEncoder().encode(password),
  );
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  )
    .join("")
    .toUpperCase();
}
/** Range format: 35 hexadecimal characters, a colon and a count. */
export function parseRange(body: string, suffix: string): number | null {
  let valid = false,
    found = 0;
  for (const line of body.split(/\r?\n/)) {
    if (!line) continue;
    const row = /^([0-9A-F]{35}):(\d{1,12})$/i.exec(line.trim());
    if (!row) return null;
    valid = true;
    // Padding rows have a count of zero.
    if (row[1].toUpperCase() === suffix) found = Number(row[2]);
  }
  return valid ? found : null;
}
export function pwnedPasswords(
  enabled = true,
  request = get,
): PasswordExposureProvider {
  const allow = limiter(1000);
  return {
    id: "pwned-passwords",
    name: "Pwned Passwords",
    homepage: "https://haveibeenpwned.com/Passwords",
    origin: "https://api.pwnedpasswords.com",
    licence: "No attribution required",
    enabled,
    async count(password): Promise<Result<number>> {
      if (!enabled) return { ok: false, reason: "disabled" };
      if (!password) return { ok: false, reason: "invalid" };
      if (!allow()) return { ok: false, reason: "rate-limited" };
      const hash = await sha1(password);
      // Only the first five of forty characters are sent. Padding hides the
      // response size.
      const answer = await request(
        "https://api.pwnedpasswords.com/range/" + hash.slice(0, 5),
        { headers: { "Add-Padding": "true" }, maxLength: 500_000 },
      );
      if (!answer.ok) return answer;
      const n = parseRange(answer.data, hash.slice(5));
      return n === null
        ? { ok: false, reason: "invalid" }
        : { ok: true, data: n };
    },
  };
}
