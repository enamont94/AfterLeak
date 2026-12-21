# AfterLeak

[Open AfterLeak](https://afterleak.vercel.app/) · [Architecture](#architecture) · [Local setup](#local-setup) · [MIT](LICENSE)

![AfterLeak — Fuite de données ? Reprenez le contrôle.](public/share.png)

**AfterLeak turns a breach notice into a personal checklist.** This public beta runs in English or French. Guidance targets residents of France. No registration is required.

**En français** — AfterLeak aide à décider quoi faire après une notification de fuite. L’analyse se déroule dans le navigateur. Les suggestions doivent être vérifiées. Le site ne recherche personne dans des fichiers de données compromises et ne confirme pas une fuite.

## Try it without sharing personal data

1. Open the [live app](https://afterleak.vercel.app/), choose a language and click **Get started**.
2. Select **Banking**. The fictional text mentions an IBAN, an email address and a telephone number. Expect three suggested categories and four actions including source verification.
3. Review the categories. You can remove suggestions, add missing items or leave everything unchecked to get a four-action general plan. A nickname is optional.
4. Generate the plan and check off an action. Print it, save a PDF, download text or review an email draft. Reloading clears the current session’s progress.

Try **Identity** next. The sample says passwords remain protected. The matcher still suggests Passwords and Account access. Deselect both. This example demonstrates why human review matters.

Never paste a password, personal number, authentication code or full notification. Use category names or the manual path. The Camille example opens a fictional plan directly.

## Architecture

Vercel serves a static Vite build over HTTPS. There is no application backend, account database, LLM, breach lookup API or email server in this repository. No API keys are required. The initial request downloads HTML, JavaScript, CSS and assets. Analysis and report generation execute entirely on the visitor’s device.

```mermaid
flowchart TD
  V[Vercel static assets] --> B[Browser]
  B --> T[Redacted text or sample]
  T --> D[Local keyword detection]
  D --> R[Review categories]
  B --> M[Manual selection]
  M --> R
  R --> P[Build prioritized plan]
  P --> W[Interactive checklist]
  W --> F[Print or download]
  W --> S[Optional copy or share]
  W --> E[Draft in user mail app]
```

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Static metadata, social cards, icons, referrer policy and content security policy |
| [main.tsx](main.tsx) | Language choice, React state, review, checklist, reset, printing and service worker registration |
| [Brand.tsx](Brand.tsx) | SVG wordmark and pixel geometry |
| [Landing.tsx](Landing.tsx) | Animated canvas, motion controls, category explorer, FAQ and official references |
| [Intake.tsx](Intake.tsx) | Three bilingual examples, 30,000-character input and live preview |
| [rules.ts](rules.ts) | Matching expressions, labels and bilingual recommendations |
| [plan.ts](plan.ts) | Ordered checklist, general fallback, display-name filtering, report and mail link construction |
| [Delivery.tsx](Delivery.tsx) | Optional recipient, email preview, clipboard, text download, print and native sharing |
| [style.css](style.css), [landing.css](landing.css) | Responsive layout, print styles and reduced motion |
| [offline.mjs](offline.mjs) | Generates the production service worker after Vite builds the app |
| [test.mjs](test.mjs) | Node tests for matching, ordering, report generation and draft validation |
| [CI workflow](.github/workflows/ci.yml) | Installs locked dependencies, tests and builds on pushes and pull requests |

### Detection and priorities

The detector normalizes accents, case and whitespace and tests each category’s expression. It returns matching rule indexes once per category. A password mention can also suggest account access. The preview updates as the text changes. Selecting a scenario shows its sample instead of merging it with the current input. The review screen lets the person correct false positives and omissions.

| Priority | Category | Example trigger |
| --- | --- | --- |
| Now | Bank and card | IBAN |
| Now | Passwords | mot de passe |
| Now | Account access | session |
| Monitor | Identity | passeport |
| Monitor | Health | santé |
| Monitor | Phone | téléphone |
| Monitor | Name and contact details | e-mail |

The plan always begins with checking the source. Confirmed categories follow in rule order. With no selection, the fallback covers source verification, clarifying scope, preserving evidence and suspicious messages. The progress counter measures completed tasks. It does not estimate breach probability. Negation, context, unusual spelling and unsupported categories may cause errors. Consult the affected organization to establish facts.

### Data lifecycle

| Data | Handling |
| --- | --- |
| Language | The only preference the app persists in localStorage, under afterleak.language. If storage is blocked, the current session still works. |
| Notice | Processed in React memory. The normal review transition clears the input. Raw text is excluded from reports. Reset or reload to clear the app’s current state. |
| Nickname and progress | In memory. The title and printout can include the nickname. Text exports omit it by default. |
| Recipient | Optional, held in the sharing panel. Draft construction rejects multiple recipients and header injection. Use an empty recipient for addresses rejected by the simple validator. |
| Email | A mailto link opens a draft. The user must check the recipient and send it. No delivery receipt is available. If no handler opens or a long message is truncated, copy the text or download it. |
| Offline files | Cache Storage holds the app shell and static assets. The cache name includes the worker scope and a build hash. A new worker removes stale caches for its own scope on activation. |

The hosting provider can see ordinary page requests. The production CSP disables script-initiated network connections via connect-src. External links, browser extensions, clipboard history, downloaded files, print services and mail clients have their own privacy behavior. Opening a draft can disclose the plan to the configured client even before sending. A plan reveals the selected categories. Share it deliberately. Reset does not delete copies outside the app.

## Local setup

Use Node.js 24 and npm. From the repository root run

```sh
npm ci
npm test
npm run build
npm exec vite preview
```

Open the localhost URL printed by Vite. Use the production preview for offline tests. The development command is npm run dev. The restrictive CSP can block live reload in development. Refresh manually if needed.

### Verification checklist

- Run tests and the build. Check the three samples and the manual fallback in both languages.
- Use fictional markers in the input and recipient. Confirm the notice is absent from every export and the recipient is absent from the PDF.
- Inspect the network panel while entering and reviewing a notice. No analysis request should appear.
- Wait for service worker activation, go offline and reload the same URL. Verify analysis, reset and export. External resources and sending email require connectivity.
- Check keyboard navigation, narrow layouts, the animation pause control and reduced motion. The canvas stops when hidden or out of view.

### Deployment

The live deployment uses Vercel. Build with npm run build and serve dist as static files at the origin root over HTTPS. Keep sw.js at the root of that scope. Avoid third-party analytics on the analysis page. After a release, close older tabs and reopen to allow a waiting worker to activate. Forks should update absolute canonical and social URLs in index.html, links in the UI and the README.

## Sources and contributions

Recommendations are editorial summaries informed by [Cybermalveillance.gouv.fr](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/que-faire-en-cas-de-fuite-de-donnees-personnelles) and [CNIL](https://www.cnil.fr/fr/comment-reagir-face-une-usurpation-didentite). AfterLeak is an independent project. Guidance does not replace professional advice.

Use synthetic data in issues, screenshots and tests. For rule changes, include an authoritative reference, French and English copy, a positive example and a counterexample. Rule indexes affect priority and fallback logic. Review plan.ts, the category explorer and tests together before changing their order.
