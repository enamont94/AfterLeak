# Road to version 1.0

23 December 2026. **Not ready: 2 conditions of 12 are met.** Version 0.8.2-beta.1 is a public beta.

|   # | Condition                                 | State                                                                                                                                  | Who can lift it                    |
| --: | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
|   1 | Macro-F1 of 95% on an unseen real corpus  | **No.** 45.2% by category and 69.3% by status on 61 real letters; 74.1% and 75.5% on fictional ones ([benchmark](BENCHMARK_RESULTS.md)) | Code and real notices              |
|   2 | 99% of critical exposures shown           | **No.** 93.8% (180 of 192); 96.2% on real letters                                                                                      | Code and real notices              |
|   3 | No critical exposure proposed as excluded | **Not yet.** 0 of 192 in this test, with and without the reader. Labels unchecked by people                                            | People to check the labels         |
|   4 | Validated on real French notices          | **No.** 16 public announcements in two tests: 51%, then 42%. No personal letter                                                        | Volunteers                         |
|   5 | Advice and official sources reviewed      | **No** professional review. 32 of 45 actions compared with their page, 13 pages to open by hand ([details](SOURCE_VALIDATION.md))      | A security or privacy professional |
|   6 | Legal review, licence of the model        | **No** ([caution](ENGINE_V4_ARCHITECTURE.md#licence-caution))                                                                          | A lawyer                           |
|   7 | Real iPhone and Android                   | **No.** [Protocol ready](OPERATIONS.md#after-deployment)                                                                               | Anyone with a phone                |
|   8 | Chromium, Firefox and WebKit engines      | **Yes**, on every push                                                                                                                 | —                                  |
|   9 | At least 20 people                        | **No.** [Protocol ready](USER_VALIDATION.md)                                                                                           | Volunteers                         |
|  10 | Independent security audit                | **No.** Internal [audit](SECURITY_AUDIT.md) only                                                                                       | An outside expert                  |
|  11 | Private vulnerability reporting           | **No**                                                                                                                                 | The owner, one click               |
|  12 | PDF export and encrypted local save       | **Yes**, tested on three engines                                                                                                       | —                                  |

Also expected before 1.0: 95% of scams warned (91% today) and a check with a screen reader.

## Goals of 0.8.1

| Goal                                      | Result                                          |
| ----------------------------------------- | ----------------------------------------------- |
| Quote for 100% of conclusions             | **Reached:** 920 of 920                         |
| No critical exposure proposed as excluded | **Reached on this test:** 0 of 192              |
| No significant regression                 | **Reached** with the precise reader             |
| Questions and useless questions measured  | **Done:** 1.1 per real letter, 30 of 66 useless |
| Critical recall 99%, macro-F1 95%         | **Missed**                                      |

## Shortest path

1. Turn on private vulnerability reporting: one click.
2. Check the site on one iPhone and one Android phone: 20 minutes each.
3. Ask one security or privacy professional and one lawyer, with the [review pack](PROFESSIONAL_REVIEW.md).
4. Have two people label the 69 real texts, with the [protocol](BENCHMARK_PROTOCOL.md#human-double-annotation-ready-not-done).
5. Run the [20-person test](USER_VALIDATION.md).
6. Collect real French notices from volunteers who agree, anonymized, labelled by people.
7. Fix, then measure on those notices. Decide.

More engine work before step 6 would mostly improve the score on invented texts.
