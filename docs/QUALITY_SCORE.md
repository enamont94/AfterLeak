# Maturity score

**70 out of 100**, on 23 December 2026, for 0.8.0-beta.1. The target was 95. This is an internal judgment, about five points either way, not a certification. Same grid as 0.7.0.

| Area               |     Max |  0.6.0 |  0.7.0 |  0.8.0 | Evidence                                                                                          | Missing points                                                      |
| ------------------ | ------: | -----: | -----: | -----: | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Engine reliability |      25 |     13 |     15 |     15 | [Benchmark](BENCHMARK_REPORT.md): fewer dangerous errors, but 91.1% fictional, 77.0% misleading   | Goals missed; real letters at 76.8%; first real French texts at 51% |
| Remediation        |      15 |      8 |     10 |     10 | Sourced actions by country, conditions, limits; letters by chosen law                             | No professional or lawyer has read them                             |
| Security           |      15 |     12 |     12 |     12 | [Audit](SECURITY_AUDIT.md), strict policy, no known vulnerable dependency, hostile texts isolated | Independent expert                                                  |
| Privacy            |      10 |      9 |      9 |      9 | No server; every request tested; reading stays local                                              | Host's logs                                                         |
| Tests              |      10 |      7 |      8 |      8 | 115 unit tests, 48 browser checks on three engines, sealed corpora                                | Human labels; real devices                                          |
| UX and design      |       8 |      4 |      5 |      5 | Dashboard checked at eight widths; identity protected by tests                                    | No user test                                                        |
| Performance        |       5 |      3 |      4 |      4 | First display in 1.5 s on a simulated slow connection and processor; reading away from the page   | Real phones                                                         |
| Accessibility      |       5 |      3 |      3 |      3 | axe without violation, keyboard, reduced motion                                                   | Screen readers, people                                              |
| Documentation      |       4 |      2 |      3 |      3 | Both languages, model and dataset cards, regression report                                        | Read by no outsider                                                 |
| Maintainability    |       3 |      1 |      1 |      1 | Modules, CI, bill of materials                                                                    | One maintainer; two reading engines and growing word lists          |
| **Total**          | **100** | **62** | **70** | **70** |                                                                                                   |                                                                     |

Open P1 defects block version 1.0 whatever the total. More than half of the 30 missing points need people, real notices or devices, not code.

The safer engine alone would have earned one more point. The first real French texts took it back.
