# Saved cases and key handling

By default nothing is kept: closing or reloading the page clears the session.

A person can choose to keep an **encrypted** copy, either in this browser or as an exported file. Both use the same format.

| Element        | Choice                                                                |
| -------------- | --------------------------------------------------------------------- |
| Key derivation | PBKDF2-HMAC-SHA-256, 600,000 iterations, random 16-byte salt per save |
| Encryption     | AES-256-GCM, random 12-byte nonce per save, header authenticated      |
| Implementation | Browser WebCrypto. No custom cryptography.                            |
| Passphrase     | 12 characters minimum. Never stored, logged or sent.                  |
| Key            | Derived when needed, not extractable, discarded afterwards            |

**Saved:** statuses chosen, context answers, completed actions, notes, letters you edited, history, and the public breach title when one was used. **Never saved:** the notice, its excerpts, the imported file, the first name and the passphrase.

## Limits

- A forgotten passphrase cannot be recovered. There is no reset.
- A weak passphrase can be guessed offline by someone who obtains the file.
- An attacker controlling the device, the browser or an extension can read everything while the case is open.
- "Clear all" removes the saved copy from this browser. Exported files stay wherever they were saved.
- Browsers may delete local storage by themselves. An exported file is safer for long cases.

On import, parameters outside sane bounds are refused, and the case is rebuilt from known fields only (`lib/case.ts`).
