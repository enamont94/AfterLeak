# Security audit

23 December 2026, version 0.7.0-beta.1. Internal review plus an adversarial review by a separate AI agent. **No human expert or external firm took part.**

| ID  | Priority | Finding and evidence                                                                         | Impact and root cause                                                                     | Fix                                                                 | Regression test                     | State     |
| --- | -------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ----------------------------------- | --------- |
| S01 | P1       | A crafted 5 MB email froze the reader for 26 s                                               | Denial of service; patterns with quadratic cost                                           | Single-pass HTML reader                                             | `import.test.mjs`, hostile mail     | Fixed     |
| S02 | P1       | 30,000 spaces in a notice took 3.3 s; a long word 0.6 s                                      | Page freeze; same cause                                                                   | Collapse blanks, bound patterns                                     | `engine.test.mjs`, manual probe     | Fixed     |
| S03 | P1       | "Clear all" could delete a saved case without asking                                         | Permanent loss; saved state ignored                                                       | Always ask                                                          | E2E `safety`                        | Fixed     |
| S04 | P1       | Saving replaced another saved case silently                                                  | Permanent loss; single slot                                                               | Ask when the case differs                                           | E2E `safety`                        | Fixed     |
| S05 | P2       | A harmless plain part could hide a malicious HTML part                                       | Missed scam; only one part read                                                           | Check both                                                          | `import.test.mjs`, hidden request   | Fixed     |
| S06 | P2       | "İ" shifted positions and hid links                                                          | Evasion; case folding changes length                                                      | Length-safe folding                                                 | Same test                           | Fixed     |
| S07 | P2       | `style-src 'unsafe-inline'` remains in the policy                                            | Limits defense against style injection; no HTML sink exists                               | Styles moved to classes, `style-src 'self'`                         | `privacy.test.mjs`                  | Fixed     |
| S08 | P3       | The passphrase stays in the open form                                                        | Readable by an extension or someone at the screen                                         | Clear after save, at the cost of retyping                           | —                                   | Accepted  |
| S09 | P3       | Automated dependency updates need human review                                               | Supply chain                                                                              | Lockfile, pinned actions, audit, SBOM                               | CI                                  | Ongoing   |
| S10 | P3       | The public script contained every `VITE_*` build variable: Vercel project ID, commit message | No secret found in it, but a future one would leak; the whole environment object was read | Read each switch by name                                            | `privacy.test.mjs`, build variables | Fixed     |
| S11 | P2       | The precise reader needs WebAssembly, so the header allows `'wasm-unsafe-eval'`              | Slightly wider policy; it does not allow JavaScript `eval`                                | The page's own policy stays without it; only the worker benefits    | `privacy.test.mjs`                  | Accepted  |
| S12 | P2       | Model and runtime are large binaries that cannot be read line by line                        | Supply chain                                                                              | Scripts published, SHA-256 checked at build time and in the browser | `reader.test.mjs`, E2E `readerless` | Mitigated |
| S13 | P2       | A damaged reader file stayed in the cache                                                    | The reader could never repair itself                                                      | Removed when its check fails                                        | E2E `reader-repair`                 | Fixed     |
| S14 | P3       | Repeated negations in a 30,000 character text took 2.8 s                                     | Page freeze; nested patterns                                                              | Results kept in memory, bounded search: about 1.3 s                 | `audit.test.mjs`                    | Reduced   |

## Checklist

| Topic                     | Result                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------- |
| XSS, injection            | No HTML sink, dynamic code or template from input (tested)                                                    |
| CSRF, SSRF, CORS          | Not applicable: no server                                                                                     |
| Uploads                   | Type by content, 5 MB, 20 PDF pages, attachments listed but never opened                                      |
| Secrets                   | None in the repository or build                                                                               |
| Policy and headers        | Two allowed external hosts; frames, objects and forms denied; same headers in browser tests, in three engines |
| Logs and telemetry        | None in the app. The host keeps its own.                                                                      |
| Browser storage           | Language, encrypted case; nothing by default                                                                  |
| Vault                     | Standard WebCrypto, parameters bounded on import                                                              |
| Advice from imported text | Never executed or followed                                                                                    |

No open P0 is known. That is not proof of absence.
