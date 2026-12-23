# Threat model

Scope: the static site, its build, local processing, two optional provider calls and the saved case. Assumption: the browser and operating system are not compromised. Reviewed on 22 December 2026 for version 0.6.0-beta.1.

## Assets

The notice and its excerpts, the data categories and notes (sensitive by inference), the passphrase, a password typed for checking, and the integrity of the advice.

## STRIDE

| Threat                 | Scenario                                         | Control                                                                                                                                            | Residual risk                                                 |
| ---------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Spoofing               | A fake notice is analyzed as real                | Requests for data are never labelled as exposure; caution signals; "cannot authenticate" shown every time                                          | People may still trust a clean-looking fake                   |
| Spoofing               | A copy of the site collects data                 | Open code, canonical address                                                                                                                       | Cannot be prevented by the app                                |
| Tampering              | Malicious markup in a notice, EML or breach name | Text rendering only, no HTML sink (tested), strict CSP                                                                                             | Browser defects                                               |
| Tampering              | Crafted case file                                | Authenticated encryption, field allowlist                                                                                                          | None known                                                    |
| Tampering              | Compromised dependency or deployment             | Lockfile, install scripts off, pinned actions, SBOM, audit                                                                                         | A malicious release of a trusted package                      |
| Tampering              | Altered model file                               | Served by the site itself, SHA-256 checked before use; a different file is refused                                                                 | Someone who can change the site can change both               |
| Denial of service      | The model exhausts a small phone                 | Optional, own worker, fixed window of 384 pieces, falls back to the rules                                                                          | Heat and battery on long texts                                |
| Repudiation            | Dispute over what was done                       | Local history, for the person only                                                                                                                 | Editable; not evidence                                        |
| Information disclosure | Provider learns what is searched                 | Whole public list downloaded, search is local; 5 of 40 hash characters for passwords                                                               | Provider sees IP address and time                             |
| Information disclosure | Shared device                                    | No storage by default, encryption, full reset                                                                                                      | Memory, history restoration, screenshots                      |
| Information disclosure | Export or mail draft                             | Notice, notes and name excluded by default                                                                                                         | Categories are visible in the plan                            |
| Denial of service      | Huge or hostile file, slow patterns              | 5 MB, 20 pages, 30,000 characters, linear HTML reader, PDF worker with timeout                                                                     | A crafted PDF can use CPU for up to 20 seconds in its worker  |
| Elevation of privilege | Instructions hidden in a notice                  | The local model only outputs six scores per category. It writes no text, calls nothing and chooses no action; an exclusion always needs the person | A crafted text can shift a status, as it can mislead a reader |

**CSRF, SSRF and SQL injection** do not apply: there is no server endpoint, session or database. **CORS** is not configured because no API is exposed.

## Privacy threats

- _Linkability_: no identifier, cookie or analytics.
- _Detectability_: contacting Have I Been Pwned reveals interest in breaches. It happens only after a click that says so.
- _Inference_: a saved or printed plan reveals categories such as health. The page warns before sharing.
- _Unawareness_: every transmission is described next to its button.

## Harm from wrong advice

This is the main risk of the product. The engine sometimes proposes to exclude exposed data ([measured rate](history/BENCHMARK_V4.md)). Controls: no exclusion without the person’s agreement, abstention, sentence shown, manual correction, official sources, and wording that never clears anyone.

Review this document before adding a server, an account, analytics, a remote or generative language model, or another provider.
