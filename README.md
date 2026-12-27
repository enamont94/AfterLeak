# AfterLeak

**From data breach detection to personal incident response.**

[Open AfterLeak](https://afterleak.vercel.app/) · [Français](README.fr.md) · [Sample plan (PDF)](docs/media/plan-en.pdf) · [MIT](LICENSE)

![AfterLeak — Fuite de données ? Reprenez le contrôle.](public/share.png)

You received a breach notice, or you wonder if your data leaked? AfterLeak helps you understand what happened, what you risk and what to do first. It is free, needs no account and works in your browser, in English and French.

> **Public beta, version 0.9.0-beta.1.** The reading is not always right, so AfterLeak asks you to confirm what it is unsure of. No user study or professional review has been done yet.

## What you can do

| Your situation               | What AfterLeak does                                                                                                                                                                |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **I received a notice**      | Reads a pasted text, TXT, PDF or EML file on your device. Shows which data is reported, possible or excluded, with the sentence behind each result. You confirm the doubtful ones. |
| **Has my data leaked?**      | Links to official email searches. Finds a company in the public Have I Been Pwned list. Checks a password without sending it.                                                      |
| **I want to protect myself** | Builds a plan from the data you select.                                                                                                                                            |

You then get a short plan: what the message says, your first three actions, then the rest in order. Each action gives its reason, its limits and its source. You can print it, keep a card for calls that quote your data, add two neutral reminders to your calendar, and use letter templates and an optional encrypted case file.

A company in the list does not mean your data was taken. The email searches open other sites: AfterLeak never receives your address.

| Home                                                           | Questions                                                            | Plan on mobile                                     |
| -------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------- |
| ![Home page with three entry points](docs/media/home-1280.png) | ![Review page asking to confirm one item](docs/media/review-375.png) | ![Action plan on a phone](docs/media/plan-375.png) |

![Plan on a computer: what the message says, then three first actions](docs/media/plan-1280.png)

**Experimental:** the precise reader and the scam warning.

## How reliable is the reading?

On 178 notices the engine had never seen, sealed before the test and read once:

| Right data and right status (micro-F1)   | Version 0.8.3 |   **Version 0.9** |
| ---------------------------------------- | ------------: | ----------------: |
| Without download                         |         64.6% |         **74.2%** |
| With the precise reader                  |         78.8% |         **78.8%** |
| 18 real American letters, without / with | 60.4% / 68.9% | **65.4% / 69.0%** |

Our goal is 95%. **It is not met** ([details](docs/BENCHMARK_RESULTS.md)).

- **It does not see everything:** 44 of 508 exposures were not shown, 6 of 76 critical ones, no better than before. You can always add an item. Reread your notice.
- **It does not propose "spared" by itself.** When a sentence says so, AfterLeak shows it with the next two and asks you.
- **It is too sure of itself on real letters:** 36% of the answers it gives without a question differ from the expected one.
- **No personal letter in French** has been tested yet.
- **Scam warning:** 91 of 100 fictional scams warned, but also 4 of 100 genuine messages (measured for version 0.7, unchanged since).
- **The precise reader is optional:** 40 MB, downloaded once if you click, then it works offline. Without it, the reading is about 5 points less accurate.
- **All labels were made by AI agents**, not by people. So were the fictional texts.

[Results, errors and method](docs/BENCHMARK_RESULTS.md) · [Safety case](docs/SAFETY_CASE.md) · [Sources of the advice](docs/SOURCE_VALIDATION.md)

## Why not simply ask an AI?

If you are willing to give it your letter, a good assistant gives better advice. We measured it, and it is not close: [method, numbers and limits](docs/strategy/16_AI_REPLACEMENT_AUDIT.md).

AfterLeak is for the other cases: you do not want to hand that letter to a third party, you want advice whose source you can open, or you want a plan to print, tick and resume.

## What it cannot do

- Confirm a breach or prove that a message is genuine.
- Prove that your data is safe. "No result" never means "no leak".
- Guarantee that a risk is gone because an action is checked.
- Replace your bank, the police, a lawyer or the organization concerned.

Procedures mainly cover France, with some EU and US guidance. More in [known limitations](docs/KNOWN_LIMITATIONS.md) and [remaining defects](docs/REMAINING_DEFECTS.md).

## Privacy

Your notice stays on your device. Nothing is saved unless you ask, and saved cases are encrypted. [Privacy](PRIVACY.md) · [Data flows](docs/DATA_FLOW.md) · [Security](SECURITY.md)

| Outside service                                               | When                               | What it receives                              |
| ------------------------------------------------------------- | ---------------------------------- | --------------------------------------------- |
| [Have I Been Pwned](https://haveibeenpwned.com/), public list | You click to download it           | A request for the whole list, not your search |
| Pwned Passwords                                               | You click to check a password      | 5 of the 40 characters of a fingerprint       |
| Vercel, which hosts the site                                  | You open it or download the reader | Ordinary connection data                      |

## How it works

```mermaid
flowchart LR
  A[Notice] --> B[Split report from advice] --> C[Find data names] --> D[Read claims: local model or rules]
  D --> E[Accept or ask] --> F[You confirm] --> G[Risks, plan, letters]
```

Everything runs in the browser; there is no server. [Architecture](docs/ARCHITECTURE.md) · [Engine 4](docs/ENGINE_V4_ARCHITECTURE.md) · [Safety policy](docs/CLASSIFICATION_SAFETY.md) · [External services](docs/API_REGISTRY.md) · [Saved cases](docs/CASE_STORAGE.md)

## Install

Node 22.18 or later.

```sh
git clone https://github.com/enamont94/AfterLeak.git
cd AfterLeak
npm ci --ignore-scripts
npm run dev
```

Check with `npm test`, then `npm run build && npm run e2e`. Serve `dist/` over HTTPS at the root of a domain. On another host, copy the headers from [vercel.json](vercel.json).

## Learn more

- **State of the project:** [road to 1.0](docs/V1_READINESS.md), [decision](docs/FINAL_GO_NO_GO.md), [score](docs/QUALITY_SCORECARD.md), [browsers](docs/BROWSER_COMPATIBILITY.md), [roadmap](ROADMAP.md)
- **Why it exists:** [comparison](docs/COMPETITIVE_ANALYSIS.md), [product audit](docs/history/PRODUCT_AUDIT.md)
- **Take part:** [contribute](CONTRIBUTING.md), [test it with people](docs/HUMAN_VALIDATION.md), [review it as a professional](docs/HUMAN_VALIDATION.md)

The code is under MIT. The reader is derived from a [published MIT model](docs/ENGINE_V4_ARCHITECTURE.md#licence-caution); read the caution before commercial reuse.

Created by Mohamed Rami Kethiri. Breach data from [Have I Been Pwned](https://haveibeenpwned.com/), CC BY 4.0.
