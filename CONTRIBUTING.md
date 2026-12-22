# Contributing to AfterLeak

Contributions in English or French are welcome. **Utilisez uniquement des exemples fictifs, même dans les captures et les tests.** The project helps people interpret a notice. A name or an email address cannot establish exposure.

## Choose a contribution

- **Incorrect interpretation** — write a short synthetic sentence, its expected data categories and the status of each. Include a counterexample that must yield another result.
- **Advice** — provide an official source, country, review date and the precise claim it supports. Distinguish editorial urgency from an official deadline.
- **Translation or accessibility** — state the screen, language, interaction method and intended outcome. Offer replacement text in context.
- **Security** — follow [SECURITY.md](SECURITY.md) for private handling. Keep sensitive details out of public issues, discussions and pull requests.

Use the [issue tracker](https://github.com/enamont94/AfterLeak/issues) for reproducible, non-sensitive problems. For larger changes, describe the user need and the privacy implications before coding. Review the [code of conduct](CODE_OF_CONDUCT.md).

## Local workflow

Fork the repository. In a clone of your fork, use Node.js 24 and npm. No API credentials are required.

```sh
git switch -c fix/notice-review
npm ci
npm test
npm run build
npm exec vite preview
```

Open the localhost URL printed by Vite. Verify the affected flow in French and English. Exercise both keyboard and touch layouts. For offline work, load the production preview over localhost, wait for the worker to activate, disable the network and reload. Re-enable networking afterwards.

## Before opening a pull request

1. Keep the diff focused. Exclude credentials, environment files, generated dependencies and real notices. Use original or compatibly licensed assets.
2. Add a regression test for behavior changes. For detection, keep development cases separate from the held-out set. Document annotation changes independently of the measured score.
3. For a privacy-sensitive path, use a unique synthetic marker. Look for it in outgoing requests, storage and exported reports. Document what you tested and what remains unknown.
4. Disclose new permissions, network requests, dependencies or persistence. Prefer local processing and make any external transfer an explicit user choice.
5. Update relevant documentation and [the changelog](CHANGELOG.md). Include reproducible steps and the exact checks run. Mark any omitted checks.

The maintainer reviews scope, bilingual behavior, official sources, failure cases and evidence before merging. Changes that could mislead people about exposure or disclose personal information take priority. Contributions are distributed under the project's [MIT license](LICENSE).
