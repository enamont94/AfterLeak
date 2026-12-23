# Road to version 1.0

23 December 2026, version 0.8.3-beta.1. **Not ready: 5 of the 14 blocking conditions are met, 9 are not.** No overall score replaces them.

|   # | Blocking condition                                                | State                                                       | What is missing                                                                                                                                              |
| --: | ----------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|   1 | No open P0 or P1 defect                                           | **No**                                                      | No P0 known. P1 open: accuracy, missed data, French, no human check ([list](REMAINING_DEFECTS.md))                                                           |
|   2 | No critical data wrongly read as spared, on an independent corpus | **No**                                                      | One identity card was suggested as spared, with a question, in the last sealed test. Corrected, not yet tested again on unseen texts. Labels made by AI      |
|   3 | No essential urgent action missing on validated scenarios         | **Not provable**                                            | 0 missing in the ten scenarios and in 96 urgent actions of the last test once questions are answered, but no professional has validated the expected answers |
|   4 | Every critical recommendation backed by a verified source         | **No**                                                      | 0 action rests on an unread page. 4 rest on common practice, two of them urgent: `pin` and `question` ([details](SOURCE_VALIDATION.md))                      |
|   5 | No false guarantee that could endanger someone                    | **Yes**, internal check and AI audit                        | —                                                                                                                                                            |
|   6 | No transfer without consent                                       | **Yes**, every request is tested                            | —                                                                                                                                                            |
|   7 | Main paths work without the AI model                              | **Yes**                                                     | —                                                                                                                                                            |
|   8 | Regression tests pass                                             | **Yes**: 139 unit tests, 49 browser checks on three engines | —                                                                                                                                                            |
|   9 | Tests with people, done and analyzed                              | **No**                                                      | At least ten people ([protocol](HUMAN_VALIDATION.md))                                                                                                        |
|  10 | Real iPhone and Android                                           | **No**                                                      | Two phones ([steps](OPERATIONS.md#after-deployment))                                                                                                         |
|  11 | Professional review of the sensitive advice                       | **No**                                                      | One security or privacy professional, one lawyer ([pack](HUMAN_VALIDATION.md))                                                                               |
|  12 | Vulnerability reporting works                                     | **No**                                                      | One click by the owner in the GitHub settings                                                                                                                |
|  13 | Limits clearly shown                                              | **Partly**                                                  | Shown on every plan and export. Whether people understand them is unknown until condition 9                                                                  |
|  14 | Screen, PDF, text and saved file agree                            | **Yes**, tested                                             | —                                                                                                                                                            |

Also wanted: real French notices from volunteers, labelled by two people; a check with a screen reader; an outside security audit; the licence question of the [model](ENGINE_V4_ARCHITECTURE.md#licence-caution).

## Shortest path

1. Turn on private vulnerability reporting: one click.
2. Check the site on one iPhone and one Android phone: 20 minutes each.
3. Have a security professional read the ten scenarios and their expected answers ([scenarios](PRE_USER_TEST_REVIEW.md)), then the advice. Have a lawyer read the letters.
4. Run the [test with ten people](HUMAN_VALIDATION.md): AfterLeak against free web search.
5. Collect real French notices from people who agree, anonymized and [labelled by two people](BENCHMARK_PROTOCOL.md#human-double-annotation-ready-not-done).
6. Fix what these show, measure on unseen notices, decide.

More engine work before step 5 would mostly improve the score on invented texts.
