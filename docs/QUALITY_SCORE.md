# Maturity score

**70 out of 100**, on 23 December 2026, for 0.8.1-beta.1. The target was 95. This is an internal judgment, about five points either way, not a certification. Same grid since 0.7.0.

| Area               |     Max |  0.6.0 |  0.7.0 |  0.8.0 |  0.8.1 | Evidence                                                                                                                                  | Missing points                                                    |
| ------------------ | ------: | -----: | -----: | -----: | -----: | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Engine reliability |      25 |     13 |     15 |     15 |     14 | [Benchmark](BENCHMARK_REPORT.md): no wrong exclusion suggested in 808 exposures, but 67.1% on real letters                                | Goals missed; 63 of 808 exposures never shown; French at 42%      |
| Remediation        |      15 |      8 |     10 |     10 |     11 | 29 of 45 actions compared with their official page and corrected; each says how far its source backs it ([details](SOURCE_VALIDATION.md)) | 16 pages to open by hand; no professional or lawyer has read them |
| Security           |      15 |     12 |     12 |     12 |     12 | [Audit](SECURITY_AUDIT.md), strict policy, no known vulnerable dependency, hostile texts isolated                                         | Independent expert                                                |
| Privacy            |      10 |      9 |      9 |      9 |      9 | No server; every request tested; reading stays local                                                                                      | Host's logs                                                       |
| Tests              |      10 |      7 |      8 |      8 |      8 | 122 unit tests, 48 browser checks, sealed corpora with two AI annotators on real texts                                                    | Human labels; real devices                                        |
| UX and design      |       8 |      4 |      5 |      5 |      5 | Dashboard checked at eight widths; identity protected by tests                                                                            | No user test                                                      |
| Performance        |       5 |      3 |      4 |      4 |      4 | First display in 1.5 s on a simulated slow connection and processor; reading away from the page                                           | Real phones                                                       |
| Accessibility      |       5 |      3 |      3 |      3 |      3 | axe without violation, keyboard, reduced motion                                                                                           | Screen readers, people                                            |
| Documentation      |       4 |      2 |      3 |      3 |      3 | Both languages, model and dataset cards, regression report                                                                                | Read by no outsider                                               |
| Maintainability    |       3 |      1 |      1 |      1 |      1 | Modules, CI, bill of materials                                                                                                            | One maintainer; two reading engines and growing word lists        |
| **Total**          | **100** | **62** | **70** | **70** | **70** |                                                                                                                                           |                                                                   |

Open P1 defects block version 1.0 whatever the total. More than half of the 30 missing points need people, real notices or devices, not code.

**Why the total has not moved.** Checking the sources earned one point. A fairer test on 61 new real letters took one back: 67%, where 77% had been published on older letters. The engine is slightly better than 0.8.0; our earlier view of it was too kind.
