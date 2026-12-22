# Architecture

AfterLeak is a static React application. It has no server, account or database. Vercel serves files; everything else happens in the browser.

```mermaid
flowchart LR
  N[Notice: paste, TXT, PDF, EML] --> E[engine.ts]
  C[Public breach catalogue] --> H[providers/hibp.ts]
  M[Manual choice] --> S
  E --> S[Review: statuses]
  H --> S
  S --> R[risk.ts]
  R --> A[remediation.ts]
  A --> P[Plan, PDF, TXT, mail draft]
  P --> V[lib/vault.ts: encrypted case]
```

| Path                           | Role                                                                                         |
| ------------------------------ | -------------------------------------------------------------------------------------------- |
| `engine.ts`, `taxonomy.ts`     | Reads a notice and returns one status per data category. See [ENGINES.md](ENGINES.md).       |
| `risk.ts`                      | Thirteen explained risks from the selected categories.                                       |
| `remediation.ts`               | Versioned actions with source, jurisdiction, conditions and limits.                          |
| `providers/`                   | External and bundled sources behind four interfaces. See [API_REGISTRY.md](API_REGISTRY.md). |
| `lib/files.ts`, `lib/eml.ts`   | Local TXT, PDF and EML reading, with size limits.                                            |
| `lib/authenticity.ts`          | Signs that a message deserves caution. Never a verdict.                                      |
| `lib/letters.ts`               | Letter templates. Nothing is sent.                                                           |
| `lib/case.ts`, `lib/vault.ts`  | Case format, validation and encryption. See [CASE_STORAGE.md](CASE_STORAGE.md).              |
| `*.tsx`                        | Screens. `main.tsx` holds the session state.                                                 |
| `offline.mjs`                  | Generates the service worker after each build.                                               |
| `benchmark.mjs`, `evaluation/` | Annotated corpora with checksums.                                                            |
| `tests/`                       | Unit tests and `e2e.mjs` browser checks.                                                     |

The engines have no browser dependency: Node runs them directly, which is how the tests and benchmark work.

## Decisions

- **No email lookup.** It would need a paid key and a server that sees the address. The app links to official services instead.
- **No language model.** Results must be reproducible, explainable and local.
- **Catalogue downloaded on demand.** Bundling it would go stale and would contact nobody, but would also hide its age. The person decides when to download it.
- **PDF reader loaded on demand.** It weighs about four times the app itself. It is cached offline after its first use.

## Reuse outside the app

`engine.ts`, `risk.ts` and `remediation.ts` could become an npm package: they are pure functions without dependencies. This is **not done yet**. A package creates a promise of stable identifiers, and the engine is not accurate enough for third parties to rely on without a review screen. The remediation catalogue is the best first candidate. An embeddable widget for organizations was also considered and postponed: an iframe on a breached company's site raises trust and independence questions, and the site currently refuses framing on purpose. A plain link is enough today.
