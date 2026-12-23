# Maturity score

**70 out of 100**, on 23 December 2026, for 0.7.0-beta.1. The target was 95. This is an internal judgment, about five points either way, not a certification.

The grid changed for this version: **the 69 given to 0.6.0 used other weights and cannot be compared.** On this grid, 0.6.0 would get 62.

| Area               |     Max |  0.6.0 |  0.7.0 | Evidence                                                                                  | Missing points                                                |
| ------------------ | ------: | -----: | -----: | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Engine reliability |      25 |     13 |     15 | [Benchmark](BENCHMARK_REPORT.md): 91.8% fictional, 84.4% misleading; scams 32 → 91 of 100 | 95% goal missed; real letters at 77.6%; no real French notice |
| Remediation        |      15 |      8 |     10 | Sourced actions by country, conditions, limits; letters by chosen law                     | No professional or lawyer has read them                       |
| Security           |      15 |     12 |     12 | [Audit](SECURITY_AUDIT.md), strict policy, no known vulnerable dependency                 | Independent expert                                            |
| Privacy            |      10 |      9 |      9 | No server; every request tested; reading stays local                                      | Host's logs                                                   |
| Tests              |      10 |      7 |      8 | 111 unit tests, 46 browser checks on three engines, sealed corpora                        | Human labels; real devices                                    |
| UX and design      |       8 |      4 |      5 | Dashboard checked at eight widths; identity protected by tests                            | No user test                                                  |
| Performance        |       5 |      3 |      4 | First display in 1.5 s on a simulated slow connection and processor; no layout shift      | Real phones                                                   |
| Accessibility      |       5 |      3 |      3 | axe without violation, keyboard, reduced motion                                           | Screen readers, people                                        |
| Documentation      |       4 |      2 |      3 | Both languages, model and dataset cards, regression report                                | Read by no outsider                                           |
| Maintainability    |       3 |      1 |      1 | Modules, CI, bill of materials                                                            | One maintainer; two reading engines and a model to retrain    |
| **Total**          | **100** | **62** | **70** |                                                                                           |                                                               |

Open P1 defects block version 1.0 whatever the total. About 15 of the 30 missing points need people, real notices or devices, not code.
