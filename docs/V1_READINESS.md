# Road to version 1.0

23 December 2026. **Not ready: 2 conditions of 12 are met.** Version 0.8.0-beta.1 is a public beta.

|   # | Condition                                 | State                                                                                                              | Who can lift it                    |
| --: | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------- |
|   1 | Macro-F1 of 95% on an unseen corpus       | **No.** 85.8% by category ([benchmark](BENCHMARK_REPORT.md))                                                       | Code and real notices              |
|   2 | 99% of critical exposures shown           | **No.** 93.8% (121 of 129)                                                                                         | Code and real notices              |
|   3 | No critical exposure proposed as excluded | **No.** 0 of 129 with the precise reader, but 1 with the simple one. Fictional notices, labels unchecked by people | Code and real notices              |
|   4 | Validated on real French notices          | **No.** 8 public announcements: 51% ([details](BENCHMARK_REPORT.md#first-real-french-texts)). No personal letter   | Volunteers                         |
|   5 | Advice and official sources reviewed      | **No** professional review                                                                                         | A security or privacy professional |
|   6 | Legal review, licence of the model        | **No** ([caution](ENGINE_V4_ARCHITECTURE.md#licence-caution))                                                      | A lawyer                           |
|   7 | Real iPhone and Android                   | **No.** [Protocol ready](OPERATIONS.md#after-deployment)                                                           | Anyone with a phone                |
|   8 | Chromium, Firefox and WebKit engines      | **Yes**, on every push                                                                                             | —                                  |
|   9 | At least 20 people                        | **No.** [Protocol ready](USER_VALIDATION.md)                                                                       | Volunteers                         |
|  10 | Independent security audit                | **No.** Internal [audit](SECURITY_AUDIT.md) only                                                                   | An outside expert                  |
|  11 | Private vulnerability reporting           | **No**                                                                                                             | The owner, one click               |
|  12 | PDF export and encrypted local save       | **Yes**, tested on three engines                                                                                   | —                                  |

Also expected before 1.0: 95% of scams warned (91% today) and a check with a screen reader.

## Shortest path

1. Turn on private vulnerability reporting: one click.
2. Check the site on one iPhone and one Android phone: 20 minutes each.
3. Ask one security or privacy professional and one lawyer, with the [review pack](PROFESSIONAL_REVIEW.md).
4. Run the [20-person test](USER_VALIDATION.md).
5. Collect real French notices from volunteers who agree, anonymized, labelled by people.
6. Fix, then measure on those notices. Decide.

More engine work before step 5 would mostly improve the score on invented texts.
