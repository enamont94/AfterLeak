# AfterLeak

**From data breach detection to personal incident response.**

[Open AfterLeak](https://afterleak.vercel.app/) · [Français](README.fr.md) · [Sample plan (PDF)](docs/media/plan-en.pdf) · [MIT](LICENSE)

![AfterLeak — Fuite de données ? Reprenez le contrôle.](public/share.png)

You received a breach notice, or you wonder if your data leaked? AfterLeak helps you understand what happened, what you risk and what to do first. It is free, needs no account and works in your browser, in English and French.

> **Public beta, version 0.8.2-beta.1.** The reading is not always right, so AfterLeak asks you to confirm what it is unsure of. No user study or professional review has been done yet.

## What you can do

| Your situation               | What AfterLeak does                                                                                                                                                                |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **I received a notice**      | Reads a pasted text, TXT, PDF or EML file on your device. Shows which data is reported, possible or excluded, with the sentence behind each result. You confirm the doubtful ones. |
| **Has my data leaked?**      | Links to official email searches. Finds a company in the public Have I Been Pwned list. Checks a password without sending it.                                                      |
| **I want to protect myself** | Builds a plan from the data you select.                                                                                                                                            |

You then get a dashboard: what to do first, why, and how far you are. It links each piece of data to its risks and to the actions that limit them. A PDF, letter templates, notes and an optional encrypted case file come with it.

A company in the list does not mean your data was taken. The email searches open other sites: AfterLeak never receives your address.

| Home                                                           | Questions                                                            | Plan on mobile                                     |
| -------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------- |
| ![Home page with three entry points](docs/media/home-1280.png) | ![Review page asking to confirm one item](docs/media/review-375.png) | ![Action plan on a phone](docs/media/plan-375.png) |

![Dashboard on a computer: first action, key figures, priority level](docs/media/plan-1280.png)

![Map linking a password to threats, consequences and actions](docs/media/map-1280.png)

**Experimental:** the precise reader and the scam warning.

## How reliable is the reading?

On texts the engine had never seen, sealed before the test and opened once:

| Test                                 | With the precise reader | Without it |
| ------------------------------------ | ----------------------: | ---------: |
| 61 real American letters             |               **67.1%** |      58.5% |
| 8 real French-language announcements |               **42.2%** |      27.8% |
| 120 fictional notices                |               **83.2%** |      67.3% |

The figure is the micro-F1: the type of data and its status must both be right. Our goal is 95%. **It is not met.** Version 0.8.0 scored 66.4%, 41.1% and 83.0% on the same texts: the progress is small.

- **Was this data exposed, yes or no?** On that simpler question, the score on real letters is 88.7%. Much of the rest is data named only in advice pages, or "was" against "may have been".
- **It misses exposed data:** 63 of 808 exposures were never shown, 12 of the 192 most sensitive included. Words it does not recognize are listed, and you can always add an item.
- **The worst error is calling exposed data "excluded".** AfterLeak never does it alone: it shows the sentence and asks. In this test it never suggested it wrongly; in the one before, once in 869.
- **It is too sure of itself on real letters:** 39% of the answers it gives without a question differ from the expected one.
- **French is measured on 16 public announcements only,** in two tests. No personal letter yet.
- **Scam warning:** 91 of 100 fictional scams warned, but also 4 of 100 genuine messages (measured for version 0.7, unchanged since).
- **The precise reader is optional:** 40 MB, downloaded once if you click, then it works offline. Without it, simpler rules read the text and ask more questions.
- **All labels were made by AI agents**, not by people. So were the fictional texts.

[Results, errors and method](docs/BENCHMARK_RESULTS.md) · [Safety case](docs/SAFETY_CASE.md) · [Sources of the advice](docs/SOURCE_VALIDATION.md)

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

- **State of the project:** [road to 1.0](docs/V1_READINESS.md), [decision](docs/FINAL_GO_NO_GO.md), [score](docs/QUALITY_SCORE.md), [browsers](docs/BROWSER_COMPATIBILITY.md), [roadmap](ROADMAP.md)
- **Why it exists:** [comparison](docs/COMPETITIVE_ANALYSIS.md), [product audit](docs/history/PRODUCT_AUDIT.md)
- **Take part:** [contribute](CONTRIBUTING.md), [test it with people](docs/USER_VALIDATION.md), [review it as a professional](docs/PROFESSIONAL_REVIEW.md)

The code is under MIT. The reader is derived from a [published MIT model](docs/ENGINE_V4_ARCHITECTURE.md#licence-caution); read the caution before commercial reuse.

Created by Mohamed Rami Kethiri. Breach data from [Have I Been Pwned](https://haveibeenpwned.com/), CC BY 4.0.
