# AfterLeak

**From data breach detection to personal incident response.**

[Open AfterLeak](https://afterleak.vercel.app/) · [Français](README.fr.md) · [Sample plan (PDF)](docs/media/plan-en.pdf) · [MIT](LICENSE)

![AfterLeak — Fuite de données ? Reprenez le contrôle.](public/share.png)

You received a breach notice, or you wonder if your data leaked? AfterLeak helps you understand what happened, what you risk and what to do first. It is free, needs no account and works in your browser, in English and French.

> **Public beta.** Automatic reading gets about one status in five wrong. Always check the result. No user study or professional review has been done yet. [Real results](docs/VALIDATION_REPORT.md)

## What you can do

| Your situation               | What AfterLeak does                                                                                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **I received a notice**      | Reads a pasted text, TXT, PDF or EML file on your device. Shows which data is reported, possible or excluded, with the sentence behind each result. Points out signs of a scam. |
| **Has my data leaked?**      | Links to official email searches. Finds a company in the public Have I Been Pwned list. Checks a password without sending it.                                                   |
| **I want to protect myself** | Builds a plan from the data you select.                                                                                                                                         |

You then get priority actions with sources, explained risks, letter templates, notes and an optional encrypted case file.

| Home                                                           | Plan on mobile                                     |
| -------------------------------------------------------------- | -------------------------------------------------- |
| ![Home page with three entry points](docs/media/home-1280.png) | ![Action plan on a phone](docs/media/plan-375.png) |

## What it cannot do

- Confirm a breach or prove that a message is genuine.
- Prove that your data is safe. "No result" never means "no leak".
- Replace your bank, the police, a lawyer or the organization concerned.

Procedures mainly cover France, with some EU and US guidance. More in [known limitations](docs/KNOWN_LIMITATIONS.md).

## Privacy

Your notice stays on your device. Nothing is saved unless you ask, and saved cases are encrypted. Two optional checks contact Have I Been Pwned, only when you click. [Privacy](PRIVACY.md) · [Data flows](docs/DATA_FLOW.md) · [Security](SECURITY.md)

## Install

Node 22.18 or later.

```sh
git clone https://github.com/enamont94/AfterLeak.git
cd AfterLeak
npm ci --ignore-scripts
npm run dev
```

Build with `npm run build`, then serve `dist/` over HTTPS at the root of a domain. On another host, copy the headers from [vercel.json](vercel.json).

## Learn more

- **How it works:** [architecture](docs/ARCHITECTURE.md), [engines](docs/ENGINES.md), [external services](docs/API_REGISTRY.md), [saved cases](docs/CASE_STORAGE.md)
- **How good it is:** [validation](docs/VALIDATION_REPORT.md), [remaining defects](docs/REMAINING_DEFECTS.md), [score](docs/QUALITY_SCORE.md), [decision](docs/GO_NO_GO.md)
- **Why it exists:** [comparison](docs/COMPETITIVE_ANALYSIS.md), [product audit](docs/PRODUCT_AUDIT.md), [roadmap](ROADMAP.md)
- **Take part:** [contribute](CONTRIBUTING.md), [test it with people](docs/USER_VALIDATION.md), [review it as a professional](docs/PROFESSIONAL_REVIEW.md)

Created by Mohamed Rami Kethiri. Breach data from [Have I Been Pwned](https://haveibeenpwned.com/), CC BY 4.0.
