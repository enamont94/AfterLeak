# Verification log · 22 December 2026

Use Node 24, Python Playwright, Chromium and optional axe-core 4.14.1. All inputs are fictional. No emails were sent.

## Reproduction

```sh
npm ci --ignore-scripts --no-fund --no-audit
npm exec -- tsc --noEmit --noFallthroughCasesInSwitch --noImplicitReturns
node .github/workflows/check-links.mjs
npm run coverage
npm audit --audit-level=high
node benchmark.mjs --dev
node benchmark.mjs
node benchmark.mjs --blind2
npm run build
python -m http.server 4189 --bind 127.0.0.1 -d dist
```

With the server running, in another shell with Python Playwright installed, set CHROMIUM to a Chromium executable or install the default Playwright browser. Set AXE_PATH to the local axe.min.js for automated accessibility checks.

```sh
ARTIFACTS=/tmp/afterleak python scripts/browser_checks.py http://127.0.0.1:4189/
python scripts/keyboard_check.py http://127.0.0.1:4189/
```

## Results

- Clean locked installation, strict control flow check, production build and 45 Node tests passed. npm audit returned zero known advisories for this lockfile on this date.
- Node test coverage measured 100% lines, 96.77% branches for engine.ts. Combined imported TypeScript modules reached 100% lines and 98.33% branches. Coverage excludes React components, generated worker and browser APIs. Legacy tests in test.mjs target the previous keyword helpers, not V2 accuracy.
- Nine viewport widths passed offline reloading, language retention and switching, samples, selection, an excluded category, action updates, invalid and valid draft addresses, default name omission, reset, manual and general paths. The test recorded no requests after reload through these interactions and found only the language in localStorage. It did not send email or prove that OS share handlers are private.
- Five French and four English A4 pages in the sample printouts. Rasterized pages inspected for page breaks, accents, legibility and clipping. Text extraction found neither the synthetic input marker nor recipient. Browser print settings may vary.
- See [accessibility](ACCESSIBILITY.md) and [threat model](THREAT_MODEL.md). Browser samples use Chromium only.

## Blinding and reproducibility

The original 100 development and 208 reserved cases were labeled before the initial run. To reproduce the first result use [revision 1586ce8](https://github.com/enamont94/AfterLeak/commit/1586ce888b0c9505b8b882dc768f35058b629e4d). The second set contains 80 new notices from an AI agent given the taxonomy IDs and annotation format, without reading predictions or prior cases. Its frozen evaluation is at [revision 2bb5f6a](https://github.com/enamont94/AfterLeak/commit/2bb5f6a8590f97056fc0ba38019f8fbbfacdca62). Run node benchmark.mjs --blind2 there. These are engineering checkpoints, not standalone releases.

| Set | Category F1 | Category plus status F1 | Exact notices |
| --- | ---: | ---: | ---: |
| [First blind run](BENCHMARK.md) | 98.98% | 80.24% | 164/208 |
| [Second blind run](BLIND2.md) | 99.53% | 88.37% | 70/80 |

The second run scored 95 true positives, 13 false positives and 12 false negatives for label pairs. Precision 87.96%, recall 88.79%. Ten notices disagreed. No expected confirmed or possible pair was classified as excluded in this sample. The samples differ in difficulty. Do not treat the difference as a controlled gain.

After review, fixes addressed denial predicates, references to an employer instead of the person's name, public accessibility, and adjectives such as “secure” describing portals. [Replay 1](REGRESSION.md) and [replay 2](REGRESSION2.md) match all labeled pairs. All 388 examples are now known. Only a fresh, sealed sample can evaluate generalization. Checksum validation and normalized duplicate checks run on each replay.
