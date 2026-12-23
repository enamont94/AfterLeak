# Quality scorecard

**65 out of 100** for 0.9.0-beta.1, 23 December 2026. The target of 95 is **not** reached.

New grid, set by the owner for this cycle. On it, 0.8.3 is worth **60**. Do not compare with the 70 given earlier on [another grid](history/QUALITY_SCORE_0.8.md). This is a judgment by the project, about five points either way, not a certification.

| Area                              |     Max |  0.8.3 |  0.9.0 | Why, with evidence                                                                                                                            | What is missing                                                                                                      |
| --------------------------------- | ------: | -----: | -----: | --------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Understanding and detecting data  |      20 |     11 | **12** | F1 from 65 to 74% without the download, 79% unchanged with it; exposures not shown unchanged at 44 of 508 ([benchmark](BENCHMARK_RESULTS.md)) | 95% on real notices labelled by people                                                                               |
| Reliability of the plans          |      20 |     12 | **13** | "I do not know" leaves 45 urgent actions out of 253 missing, 98 before; card, licence and order corrected                                     | 11 urgent actions missing with right answers; two urgent actions without a source; no professional review            |
| Security and privacy              |      15 |     12 | **12** | Strict policy, every request tested, no known vulnerable dependency, risk register ([threats](THREAT_MODEL.md))                               | Outside audit; private reporting switched off                                                                        |
| Handling of doubt                 |      10 |      5 |  **7** | "Spared" never suggested; two next sentences shown; critical unknowns always asked                                                            | Half of the questions are useless; nobody has been watched answering them                                            |
| Experience and accessibility      |      10 |      6 |  **7** | Slowest interaction from about 0.4 s to 0.1 s on a slowed processor; languages announced; axe without violation at 320 to 1920 px             | User test, real screen reader                                                                                        |
| Tests and independent validation  |      10 |      7 |  **7** | 183 unit tests, 52 browser checks, two sealed tests, three rounds by an AI auditor                                                            | Labels by people; a quarter of the faults put in on purpose go unnoticed by the unit tests ([log](ITERATION_LOG.md)) |
| Performance and resilience        |       5 |      4 |  **4** | First display 1.5 s, no layout shift, interaction 88 ms: laboratory figures, slowed network and processor                                     | Real phones; memory of the reader                                                                                    |
| Architecture and maintainability  |       5 |      3 |  **3** | Hand-written trap list removed, small learned table shared by both modes                                                                      | Word lists still very large; one maintainer                                                                          |
| Human and professional validation |       5 |      0 |  **0** | None done. [Protocols ready](HUMAN_VALIDATION.md)                                                                                             | Everything                                                                                                           |
| **Total**                         | **100** | **60** | **65** |                                                                                                                                               |                                                                                                                      |

An area earns nothing for a check that was prepared but not done. Whatever the total, an open P1 blocks [version 1.0](V1_READINESS.md).

## Where the 35 missing points are

- **About 20** need people: labels, users, professionals, phones.
- **About 10** need real notices to learn from, then engine work.
- **About 5** are ordinary engineering: fewer useless questions, stricter unit tests, smaller word lists.

So **95 cannot be reached by code alone**, and this project will not claim it.
