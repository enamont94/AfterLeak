# AfterLeak

[Français](README.fr.md) · [Try the public beta](https://afterleak.vercel.app/) · [Sample report](docs/media/plan-en.pdf) · [MIT](LICENSE)

![AfterLeak — Fuite de données ? Reprenez le contrôle.](public/share.png)

**Turn a breach notice into a checklist you can review and keep.** AfterLeak reads a redacted excerpt in your browser and helps you decide what to check first. No registration, paid API or remote analysis service is required. English and French are available. The administrative guidance is specific to France.

AfterLeak cannot authenticate a notice or look up a person in breach databases. **Never paste actual passwords, account numbers, verification codes or identity documents.** Use the manual route on a shared device.

## Try it in a minute

1. Choose your language. Try the fictional **Banking**, **Account** or **Identity** notice. Alternatively, select known data types manually or open the general plan if you are unsure.
2. Check each label against the notice. Expand a match to see its source passage and reasoning. Correct mistakes and add missing categories. Optionally indicate suspicious activity, password reuse or a password you have already changed.
3. Review the first suggested action, then the timeline. Mark completed tasks and keep a copy before reloading. The counter tracks tasks completed. It cannot measure a reduction in actual risk.

| Desktop home | Mobile plan |
| --- | --- |
| ![Home page and local analysis form](docs/media/home-1280.png) | ![Action plan on a narrow screen](docs/media/plan-375.png) |

[Mobile home](docs/media/home-375.png) · [Desktop plan](docs/media/plan-1280.png) · [English PDF](docs/media/plan-en.pdf) · [French PDF](docs/media/plan-fr.pdf)

### A worked example

> Your IBAN was exposed but your card details were not affected.

The engine separates the clauses. It labels the IBAN as reported exposed and card details as explicitly excluded. If you agree and leave the context questions unchecked, the plan shows **Moderate** vigilance. It suggests checking the notice and account activity, reviewing updates and the next statement, and watching for unsolicited requests. The excluded card does not trigger a card-specific action. A suspicious transaction changes the priority.

## Architecture

Vercel serves a static build. React holds answers in memory. A deterministic TypeScript engine performs analysis and generates recommendations on the device. There is no application backend, account database, LLM or mail server.

```mermaid
flowchart TD
    H[Static host] --> B[Browser]
    B --> T[Redacted notice or example]
    T --> E[Local detection]
    E --> R[Review labels]
    B --> M[Manual selection]
    M --> R
    R --> P[Context and priorities]
    B --> G[Unknown scope]
    G --> C[Checklist]
    P --> C
    C --> F[Local print or download]
    C --> S[Optional external sharing]
```

| Implementation | Responsibility |
| --- | --- |
| [main.tsx](main.tsx), [Brand](Brand.tsx), [Landing](Landing.tsx), [Intake](Intake.tsx) | Session state, language, animation controls, fictional examples and preview |
| [Taxonomy](taxonomy.ts), [engine](engine.ts) | Stable category IDs, bilingual terms, normalization, segmentation, context, negation, evidence and qualitative confidence |
| [Review](Review.tsx), [risk](risk.ts) | User corrections, context, combinations, deduplication and time windows |
| [Results](Results.tsx), [print CSS](results.css) | Summary, unresolved categories, rationale, source links, progress and A4 printing |
| [Delivery](Delivery.tsx), [plan helpers](plan.ts) | Text rendering, nickname filtering, clipboard, native sharing and mail draft |
| [index.html](index.html), [offline worker generator](offline.mjs), [Vercel configuration](vercel.json) | Metadata, cache lifecycle and HTTP policies |

### How the engine makes decisions

The taxonomy covers 41 categories in seven interface groups. The analyzer accepts up to 30,000 UTF-16 code units. A finding includes a stable category ID, a rule ID, a source excerpt, an explanation and a qualitative confidence label. Confidence has no calibrated probability interpretation.

| Status | Meaning | Effect after review |
| --- | --- | --- |
| `CONFIRMED_EXPOSURE` | Exposure asserted by the text or selected by the user | Apply relevant actions |
| `POSSIBLE_EXPOSURE` | Exposure is plausible | Include conditional precautions |
| `EXPLICITLY_EXCLUDED` | The data is described as unaffected | Skip targeted actions |
| `UNKNOWN` | Missing context or a generic reminder | Clarify before relying on it |
| `CONTRADICTORY_INFORMATION` | Incompatible statements | Review both passages |

Unknown and contradictory items remain unresolved and do not trigger targeted recommendations on their own. Wording, implicit references, detached lists and overlapping negations can mislead the detector. Ask the organization to clarify uncertain scope.

The highest applicable scenario determines the vigilance level. Possible exposure lowers scenario priority by one step with a floor of Caution. The rule set accounts for combinations such as IBAN plus phone. Each action has a stable ID, rationale, completion check, source and review date. Only relevant time windows appear, from immediate action through 24 hours, seven days, 30 days and ongoing monitoring. These are editorial scheduling aids. [Methodology](docs/RISK_METHODOLOGY.md) · [Official references](docs/RECOMMENDATION_SOURCES.md)

## Data boundaries

Only the language preference is written to localStorage. The service worker caches public assets. A reload clears current answers. The host can see ordinary page and update requests. The notice and matched excerpts stay out of generated reports.

The optional nickname appears on the page and printout. Text sharing excludes it by default. Opening a mail draft transfers the plan and optional address to the configured mail handler, which may synchronize the draft. Check it before sending. Copy or download the plan if a long draft is truncated. Reset cannot remove exported files, clipboard entries or third-party copies.

[Privacy](PRIVACY.md) · [Data flow](docs/DATA_FLOW.md) · [Threat model](docs/THREAT_MODEL.md) · [Security architecture](docs/SECURITY_ARCHITECTURE.md) · [Report a concern](SECURITY.md)

## Run, test and deploy

Use Node.js 24 and npm from the repository root. No API credentials are needed.

```sh
npm ci
npm test
npm run coverage
npm run benchmark
npm run build
npm exec vite preview
```

Use `npm run dev` for editing. For offline checks, open the production preview, wait for the worker to activate, disable connectivity and reload the same URL. Close old tabs to allow a waiting worker to activate. External resources and sending email require connectivity.

With the preview running, use a second terminal and an isolated Python environment for browser tests. Replace the URL if Vite chose another port.

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/browser_checks.py http://localhost:4173/
```

Set `ARTIFACTS` to a writable test directory and optionally `AXE_PATH` to a local axe-core script. See [test strategy](docs/TEST_STRATEGY.md) and [browser checks](scripts/browser_checks.py).

Build with `npm run build` and serve `dist/` over HTTPS at the site root. Keep the generated worker at `/sw.js`. For another host, reproduce the HTTP policies, replace absolute metadata and sitemap URLs, and verify offline updates. The [CI definition](.github/workflows/ci.yml) covers dependency installation, type and link checks, tests, build and dependency audit.

## Evaluation and release status

The [initial benchmark](docs/BENCHMARK.md) used 100 development and 208 reserved synthetic notices. The first held-out run scored 98.98% micro-F1 for categories alone and 80.24% for the exact category and status together. These historical figures explain why review is essential. After developers inspect failures, reruns on those records measure regression performance. Synthetic data cannot establish field accuracy or usability.

[Quality assessment](docs/QUALITY_SCORE.md) · [Pilot protocol](docs/USER_VALIDATION.md) · [Technical roadmap](docs/ROADMAP.md) · [Project roadmap](ROADMAP.md)

Created by Mohamed Rami Kethiri. To contribute, use fictional examples only. Include expected labels, English and French wording, a counterexample and authoritative sources for any advice. Read the [contribution guide](CONTRIBUTING.md), [code of conduct](CODE_OF_CONDUCT.md) and [change log](CHANGELOG.md).

[Second blind run](docs/BLIND2.md) · [Reproduction and post-correction replays](docs/TEST_STRATEGY.md) · [Limits](docs/KNOWN_LIMITATIONS.md) · [Accessibility](docs/ACCESSIBILITY.md)

On 80 new synthetic notices, category-plus-status F1 reached 88.37% before additional edits. The revised matcher still needs a fresh independent evaluation.
