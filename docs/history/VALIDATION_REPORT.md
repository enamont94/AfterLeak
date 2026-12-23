# Validation report

22 December 2026. Real results, including failures.

## Engine 4, version 0.6.0-beta.1

[BENCHMARK_V4.md](BENCHMARK_V4.md) holds the current results: **94.99%** on 200 fictional notices, **85.99%** on 120 misleading ones, **78.34%** on 35 real letters. The 95% goal is missed.

## Earlier engines (history)

Five corpora were written by separate AI agents that could not see the code, then sealed by checksum. Each was opened **once**, on an engine already committed. All notices are fictional; the authors were models, not victims or professionals.

| Corpus                    | Notices | Engine | Category + status, micro-F1 | Category only | Notices where exposed data was shown as excluded | Original engine, same corpus |
| ------------------------- | ------: | ------ | --------------------------: | ------------: | -----------------------------------------------: | ---------------------------: |
| [1](FINAL_BENCHMARK.md)   |     160 | 3.0    |                      60.68% |        96.60% |                                                9 |                       52.74% |
| [2](FINAL_BENCHMARK_2.md) |     120 | 3.1    |                      87.94% |        98.19% |                                                3 |                       64.38% |
| [3](FINAL_BENCHMARK_3.md) |     120 | 3.2    |                      79.86% |        97.53% |                                               11 |                       59.05% |
| [4](FINAL_BENCHMARK_4.md) |     120 | 3.3    |                      82.00% |        98.22% |                                                6 |                       58.07% |
| [5](FINAL_BENCHMARK_5.md) |     120 | 3.4    |                  **81.93%** |        96.89% |                                                2 |                       60.07% |

**The 95% target is missed.** Results have stayed around 80 to 88% since version 3.1. Finding the data type works; understanding the claim is hard. More rules gave small gains, so tuning has stopped.

### Engine 3.5

Corpus 5 and further probing revealed two serious misreadings of ordinary sentences ("unauthorized access to…: name, email" and "except for your email, nothing was taken"). Shipping them knowingly would have been wrong, so they were fixed afterwards. It was then measured on new corpora: 76.48, 70.04 and 37.79% (see above). On corpora it has now seen, it scores 83.54% on corpus 5, 84.00% on corpus 4 and 89 to 98% on the first three; it shows no exposed data as excluded in any of them. Those figures are regression checks only.

### By status, corpus 5

| Status        | Precision | Recall |     F1 |
| ------------- | --------: | -----: | -----: |
| Reported      |    93.77% | 83.10% | 88.12% |
| Possible      |   100.00% | 80.65% | 89.29% |
| Excluded      |    85.48% | 80.30% | 82.81% |
| Unknown       |    40.51% | 72.73% | 52.03% |
| Contradictory |    55.56% | 83.33% | 66.67% |

Macro-F1 by category: 77.45%. The engine answers "unknown" too often, partly by design. Results by category and language are in each report. Corpora in total: 1,213 notices.

## Critical remediation errors

No systematic count of wrong plans was made, so the target "no critical remediation error on the final corpus" is **not demonstrated**. A false exclusion removes an action, and two occurred in corpus 5.

## Software checks

| Check                                                                                                                                | Result                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Unit, contract, privacy and security tests                                                                                           | 83 of 83                                                      |
| Browser checks: three entry points, files, vault, scam path, offline, keyboard, PDF, two languages, provider failure, precise reader | Chromium 24, Firefox 23, WebKit 23; all pass                  |
| Automated accessibility (axe, WCAG 2.2 AA tags) at 320 to 1920 px                                                                    | No violation reported                                         |
| Line coverage                                                                                                                        | 97%; `engine.ts` 92%, PDF reading covered only in the browser |
| Known vulnerable packages (`npm audit`)                                                                                              | 0                                                             |
| Longest analysis found for a hostile 30,000-character text                                                                           | Under 0.1 s here                                              |
| Real call to both HIBP services                                                                                                      | Passed                                                        |

## Not validated

People, professionals, real Safari and phones, real screen readers, real French notices, field performance. See [REMAINING_DEFECTS.md](../REMAINING_DEFECTS.md).

Reproduce: `npm test`, `npm run build && npm run e2e`. Engine 4: see [its benchmark](BENCHMARK_V4.md#reproduce).
