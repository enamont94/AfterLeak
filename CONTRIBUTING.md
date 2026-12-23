# Contributing

Thank you for helping. **Never submit a real notice or personal data**, even redacted: write a fictional example.

## Set up

Node 22.18 or later (CI uses 24).

```sh
npm ci --ignore-scripts
npm run dev
```

## Before a pull request

```sh
npx prettier --check "*.{ts,tsx,css,mjs,json,html}" "{lib,providers,tests}/**" "research/*.mjs"
npm test
npm run build
npm run e2e        # needs Chromium: npx playwright install chromium
```

`BROWSER=firefox` or `webkit` changes the engine. `ONLY=vault npm run e2e` runs one browser check. `ARTIFACTS=out npm run e2e` keeps screenshots and the PDF.

## Retrain or measure the reader

Python 3.11 or later with `torch`, `transformers`, `onnx` and `wordfreq`.

```sh
node research/dump.mjs data.json evaluation/development-*.psv
python research/prune.py BASE_MODEL base data.json
python research/train.py data.json out --base base --train development-6,development-7 --test development-8
python research/export.py base out.pt public/reader
node research/predict.mjs public/reader data.json predictions.json
node research/evaluate.mjs data.json predictions.json   # or: rules
```

Move the generated `reader-files.ts` to the root. A model is only as good as its last [independent benchmark](docs/history/BENCHMARK_V4.md).

## Useful contributions

- **A misread sentence.** Open an issue with a fictional sentence and the expected status. It is the most useful help.
- **Better advice.** Edit `remediation.ts` with an official source, its check date, jurisdiction and limits. Update both languages.
- **A provider.** Implement an interface from `providers/types.ts`. Requirements: documented and authorized API, free use, validated answers, explicit failures, contract tests, and an entry in [API_REGISTRY.md](docs/API_REGISTRY.md). Stolen databases are never accepted.

## Engine rules

1. All opened corpora in `evaluation/` are development data now.
2. Never edit a published label. Add an entry to `convention-3.psv` with a reason.
3. To claim an independent result: commit the engine first, have someone else write and seal a new corpus, open it once, publish the result whatever it is.
4. Prefer "unknown" to a wrong "excluded".

New dependencies, servers, analytics and other models need an issue first. Follow the [code of conduct](CODE_OF_CONDUCT.md).
