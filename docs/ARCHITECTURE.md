# Architecture

AfterLeak is a static React application. It has no server, account or database. Vercel serves files; everything else happens in the browser.

```mermaid
flowchart LR
  N[Notice: paste, TXT, PDF, EML] --> E[Engine 4: split, find, read, judge]
  C[Public breach catalogue] --> H[providers/hibp.ts]
  M[Manual choice] --> S
  E --> S[Review: the person confirms]
  H --> S
  S --> R[risk.ts]
  R --> A[remediation.ts]
  A --> P[Plan, PDF, TXT, mail draft]
  P --> V[lib/vault.ts: encrypted case]
```

| Path                                                                      | Role                                                                                                        |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `lib/document.ts`, `lib/spans.ts`, `taxonomy.ts`                          | Splits report from advice, finds data names and their position.                                             |
| `lib/reader.ts`, `lib/tokenizer.ts`, `reader.worker.ts`, `public/reader/` | Optional local model. See [engine 4](ENGINE_V4_ARCHITECTURE.md).                                            |
| `engine.ts`, `lib/scope.ts`, `synonyms.ts`                                | Rules, one of the opinions weighed by the default reading.                                                  |
| `lib/analysis.ts`, `lib/background.ts`, `analysis.worker.ts`              | Reads the notice in a worker, so that the page never freezes.                                               |
| `lib/arbiter.ts`, `lib/arbiter-data.ts`                                   | Default reading: clues around each mention, and a table learned from notices.                               |
| `lib/cleared.ts`                                                          | Forbids suggesting "spared" when anything contests the denial.                                              |
| `lib/critical.ts`                                                         | Data for which an error does the most harm.                                                                 |
| `lib/unread.ts`                                                           | Lists words that look like data but are not recognized.                                                     |
| `lib/judge.ts`                                                            | Accept, ask or set apart. See [safety policy](CLASSIFICATION_SAFETY.md).                                    |
| `risk.ts`                                                                 | Explained risks from the selected categories.                                                               |
| `remediation.ts`                                                          | Versioned actions with source, jurisdiction, conditions and limits.                                         |
| `providers/`                                                              | External and bundled sources behind four interfaces. See [API_REGISTRY.md](API_REGISTRY.md).                |
| `lib/files.ts`, `lib/eml.ts`                                              | Local TXT, PDF and EML reading, with size limits.                                                           |
| `lib/authenticity.ts`                                                     | Signs that a message deserves caution. Never a verdict. `lib/wording.ts` weighs the wording.                |
| `lib/letters.ts`, `lib/law.ts`                                            | Letter templates and versioned legal facts by country. Nothing is sent.                                     |
| `lib/case.ts`, `lib/vault.ts`                                             | Case format, validation and encryption. See [CASE_STORAGE.md](CASE_STORAGE.md).                             |
| `lib/dashboard.ts`, `Dashboard.tsx`                                       | Counts, map and progress computed from the plan; nothing is entered by hand. SVG and CSS, no chart library. |
| `*.tsx`                                                                   | Screens. `main.tsx` holds the session state.                                                                |
| `offline.mjs`                                                             | Generates the service worker after each build.                                                              |
| `benchmark.mjs`, `evaluation/`, `research/`                               | Annotated corpora with checksums; training, export and measurement scripts.                                 |
| `tests/`                                                                  | Unit tests and `e2e.mjs` browser checks.                                                                    |

The engines have no browser dependency: Node runs them directly, which is how the tests and benchmark work.

## Decisions

- **No email lookup.** It would need a paid key and a server that sees the address. The app links to official services instead.
- **A small local model, optional.** The former rule was "no language model". Rules stopped improving, so a model that only classifies was compared on sealed corpora and adopted. It is local, gives the same answer to the same text, writes nothing, and the sentence behind each result is shown.
- **Catalogue downloaded on demand.** Bundling it would go stale and would contact nobody, but would also hide its age. The person decides when to download it.
- **PDF reader loaded on demand.** It weighs about four times the app itself. It is cached offline after its first use.

## Reuse outside the app

`engine.ts`, `risk.ts` and `remediation.ts` could become an npm package: they are pure functions without dependencies. This is **not done yet**. A package creates a promise of stable identifiers, and the engine is not accurate enough for third parties to rely on without a review screen. The remediation catalogue is the best first candidate. An embeddable widget for organizations was also considered and postponed: an iframe on a breached company's site raises trust and independence questions, and the site currently refuses framing on purpose. A plain link is enough today.
