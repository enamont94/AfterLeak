# AfterLeak

**Turn a breach notice into a personal checklist.** Free, bilingual (FR/EN), MIT licensed. Early preview v0.1.0.

Paste a redacted excerpt or select categories manually. Confirm which items were actually affected, then work through the suggested actions. Print or select Save as PDF in your browser. The report excludes the original message.

## Try it locally

Use Node.js 24 and npm.

```sh
npm ci
npm test
npm run build
npm exec vite preview
```

Open the local preview URL. Try the fictional example first. Uncheck passwords and account access because the example says they were protected. After the service worker installs, reload the same URL offline.

For Cloudflare Pages use Node 24, build command `npm run build`, output `dist`. Serve over HTTPS without third-party scripts or analytics.

## Privacy and limitations

- No backend, account, model API, tracking or persistent answer storage. The production worker caches application files only. Reloading clears progress. Hosting providers can see ordinary page requests. Official references open external sites when clicked.
- Never paste secrets. Prefer manual selection on shared devices. Browser extensions, clipboard history and saved PDFs are outside the app’s control.
- Keyword matches are suggestions. Negations, unusual phrasing and unsupported data types can lead to incorrect matches. The checklist prioritizes actions by category and cannot verify an incident, assess its probability or replace professional advice.
- Guidance is oriented toward France in both languages. Review [Cybermalveillance.gouv.fr](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/que-faire-en-cas-de-fuite-de-donnees-personnelles) and [CNIL](https://www.cnil.fr/fr/comment-reagir-face-une-usurpation-didentite).

## Contribute

Use fictional examples only, including in issues. Add bilingual rules in `rules.ts`, cite the guidance behind changes and extend `test.mjs`. Run tests and the production build before submitting a pull request.

The first visit asks for English or French. Only this preference is saved in localStorage (afterleak.language). Use the header to change it. The logo and typing effects respect reduced motion.
