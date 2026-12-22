# Maturity score

**67 out of 100**, on 22 December 2026, for 0.5.0-beta.1. Each score is an internal judgment based on the evidence listed. It is not a certification. Margin of judgment: about five points either way.

| Area                        |     Max |  Score | Evidence                                                                      | Missing                                      |
| --------------------------- | ------: | -----: | ----------------------------------------------------------------------------- | -------------------------------------------- |
| Public usefulness           |      10 |      7 | Growing need, official figures, three entry points                            | Proof that people use it                     |
| Differentiation             |      10 |      6 | [Dated comparison](COMPETITIVE_ANALYSIS.md)                                   | Users preferring it to a leaflet or 17Cyber  |
| Engine reliability          |      15 |      8 | [81.93% on an unseen corpus](VALIDATION_REPORT.md); abstention and correction | 95% target; no false exclusion               |
| Remediation quality         |      15 |     10 | 24 sourced actions, country, conditions, limits, letters                      | Professional review; count of wrong plans    |
| Security                    |      15 |     12 | [Audit](SECURITY_AUDIT.md), tests, strict policy, bounded files               | Independent expert                           |
| Privacy                     |      10 |      9 | No server; every request tested                                               | Host's logs; provider sees IP address        |
| UX and accessibility        |      10 |      7 | [Automated checks](ACCESSIBILITY.md), keyboard, two languages                 | Screen readers, other browsers, people       |
| Software quality            |       5 |      4 | 72 unit and 19 browser checks, 97% line coverage                              | Chromium only; long patterns                 |
| Open source maintenance     |       5 |      4 | Guides, CI, SBOM, pinned tools                                                | One maintainer, no outside contribution seen |
| Independent user validation |       5 |      0 | None                                                                          | Pilot                                        |
| **Total**                   | **100** | **67** |                                                                               |                                              |

The previous grid gave 81 with different weights and before the unseen corpora existed. The two totals cannot be compared; the drop mostly reflects stricter evidence.

Rule: work not done earns nothing, and an open critical defect blocks version 1.0 whatever the total. The 75 points planned for 0.5.0 are not reached, so this version is published as a beta. [Next steps](../ROADMAP.md).
