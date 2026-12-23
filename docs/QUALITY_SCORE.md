# Maturity score

**69 out of 100**, on 22 December 2026, for 0.6.0-beta.1 (67 for 0.5.0-beta.1, same grid). Each score is an internal judgment based on the evidence listed. It is not a certification. Margin of judgment: about five points either way.

| Area                        |     Max |  Score | Change | Evidence                                                                                            | Missing                                      |
| --------------------------- | ------: | -----: | -----: | --------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Public usefulness           |      10 |      7 |        | Growing need, official figures, three entry points                                                  | Proof that people use it                     |
| Differentiation             |      10 |      6 |        | [Dated comparison](COMPETITIVE_ANALYSIS.md)                                                         | Users preferring it to a leaflet or 17Cyber  |
| Engine reliability          |      15 |      9 |     +1 | [94.99% fictional, 85.99% misleading, 78.34% real](history/BENCHMARK_V4.md); no exclusion without agreement | 95% on real notices, French and English      |
| Remediation quality         |      15 |     10 |        | 24 sourced actions, country, conditions, limits, letters                                            | Professional review; count of wrong plans    |
| Security                    |      15 |     12 |        | [Audit](SECURITY_AUDIT.md), tests, no inline styles, every reader file checked                      | Independent expert                           |
| Privacy                     |      10 |      9 |        | No server; every request tested; reading stays local                                                | Host's logs; provider sees IP address        |
| UX and accessibility        |      10 |      8 |     +1 | [Three browser engines](BROWSER_COMPATIBILITY.md), axe, keyboard, two languages                     | Screen readers, phones, people               |
| Software quality            |       5 |      4 |        | 83 unit tests, 24 browser checks                                                                    | Two reading engines to keep                  |
| Open source maintenance     |       5 |      4 |        | Guides, CI, SBOM, pinned tools, training scripts published                                          | One maintainer, no outside contribution seen |
| Independent user validation |       5 |      0 |        | None                                                                                                | Pilot                                        |
| **Total**                   | **100** | **69** | **+2** |                                                                                                     |                                              |

Engine reliability gains only one point despite a large jump on tests: real letters revealed that earlier scores were flattering.

Rule: work not done earns nothing, and an open P1 defect blocks version 1.0 whatever the total. The 85 points planned for 0.6.0 are not reached, so this version is a beta. [Next steps](V1_READINESS.md).
