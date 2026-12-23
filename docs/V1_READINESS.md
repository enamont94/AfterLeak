# Road to version 1.0

23 December 2026, version 0.9.0-beta.1. **Not ready: 5 of the 16 blocking conditions are met, 1 partly, 10 are not.** No overall score replaces them.

|   # | Blocking condition                                                | State             | Evidence, or what is missing                                                   |
| --: | ----------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------ |
|   1 | No open P0 or P1 defect                                           | **No**            | No P0 known. 8 P1 open ([register](REMAINING_DEFECTS.md))                      |
|   2 | 99% of critical exposures shown or asked                          | **No**            | 92% on unseen texts ([benchmark](BENCHMARK_RESULTS.md))                        |
|   3 | F1 of 95%, overall and per language                               | **No**            | 74%, 79% with the reader                                                       |
|   4 | No critical exposure suggested as spared                          | **Yes**           | The application no longer suggests it                                          |
|   5 | No essential urgent action missing                                | **No**            | 11 of 253 with right answers. No professional has validated the expected ones  |
|   6 | Every urgent action backed by a verified source                   | **No**            | `pin` and `question` rest on common practice ([sources](SOURCE_VALIDATION.md)) |
|   7 | No false guarantee                                                | **Yes**, AI audit | —                                                                              |
|   8 | No transfer without consent; main paths work without the AI model | **Yes**, tested   | —                                                                              |
|   9 | Regression tests and main paths pass                              | **Yes**           | 183 unit tests, 52 browser checks on three engines                             |
|  10 | Final adversarial audit passed                                    | **No**            | Veto lifted for the beta, kept for 1.0                                         |
|  11 | Tests with people                                                 | **No**            | At least ten people ([protocol](HUMAN_VALIDATION.md))                          |
|  12 | Real iPhone and Android                                           | **No**            | Two phones ([table](HUMAN_VALIDATION.md))                                      |
|  13 | Professional review                                               | **No**            | One security professional, one lawyer                                          |
|  14 | Vulnerability reporting works                                     | **No**            | One click by the owner                                                         |
|  15 | Limits clearly shown                                              | **Partly**        | On every plan and export. Understood by people? Unknown until condition 11     |
|  16 | Screen, PDF, text and saved file agree                            | **Yes**, tested   | —                                                                              |

Also wanted: maturity of 95 out of 100 ([scorecard](QUALITY_SCORECARD.md): 65).

## Shortest path

1. Turn on private vulnerability reporting: one click.
2. Check the site on one iPhone and one Android phone: 20 minutes each.
3. Have a security professional read the ten scenarios ([scenarios](PRE_USER_TEST_REVIEW.md)), then the advice. Have a lawyer read the letters.
4. Run the [test with ten people](HUMAN_VALIDATION.md): AfterLeak against free web search.
5. Collect real French letters from people who agree, [labelled by two people](BENCHMARK_PROTOCOL.md#human-double-annotation-ready-not-done).
6. Train the detection of data names on part of them, measure on the rest, decide.

**Engine work before step 5 is no longer useful.** The last cycle showed it: new words found nothing more on unseen texts.
