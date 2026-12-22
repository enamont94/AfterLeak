/** Password-based encryption for a saved case. Key handling: docs/CASE_STORAGE.md.
 * The passphrase never leaves this module's arguments and is never stored. */
const iterations = 600_000;
export const minPassphrase = 12;
export type Sealed = {
  app: "afterleak";
  v: 1;
  kdf: "PBKDF2-SHA256";
  iterations: number;
  salt: string;
  iv: string;
  data: string;
};
const encode = (b: Uint8Array) => {
  let s = "";
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s);
};
const decode = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function key(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
  rounds: number,
) {
  const base = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase.normalize("NFKC")),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
// Authenticated but not secret: a tampered header fails to decrypt.
const aad = (rounds: number) =>
  new TextEncoder().encode("afterleak:1:" + rounds);
export async function seal(
  value: unknown,
  passphrase: string,
): Promise<Sealed> {
  if (passphrase.length < minPassphrase) throw new Error("short");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad(iterations) },
    await key(passphrase, salt, iterations),
    new TextEncoder().encode(JSON.stringify(value)),
  );
  return {
    app: "afterleak",
    v: 1,
    kdf: "PBKDF2-SHA256",
    iterations,
    salt: encode(salt),
    iv: encode(iv),
    data: encode(new Uint8Array(data)),
  };
}
export async function open(raw: unknown, passphrase: string): Promise<unknown> {
  const s = raw as Sealed;
  if (
    s?.app !== "afterleak" ||
    s.v !== 1 ||
    s.kdf !== "PBKDF2-SHA256" ||
    // Reject weakened files and files built to freeze the browser.
    !(s.iterations >= 100_000 && s.iterations <= 2_000_000) ||
    ![s.salt, s.iv, s.data].every((x) => typeof x === "string") ||
    s.data.length > 2_000_000
  )
    throw new Error("format");
  let plain: ArrayBuffer;
  try {
    plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: decode(s.iv), additionalData: aad(s.iterations) },
      await key(passphrase, decode(s.salt), s.iterations),
      decode(s.data),
    );
  } catch {
    // Wrong passphrase and corrupted data are indistinguishable by design.
    throw new Error("passphrase");
  }
  return JSON.parse(new TextDecoder().decode(plain));
}
