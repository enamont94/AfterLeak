# Road to 95

State on 23 December 2026: **65 of 100** ([scorecard](QUALITY_SCORECARD.md)). Read this page first to resume the work.

| Step                                                                      | Who                    | Points at stake | Done when                                        |
| ------------------------------------------------------------------------- | ---------------------- | --------------: | ------------------------------------------------ |
| 1. Switch on private vulnerability reporting                              | Owner                  |               1 | The Security tab offers "Report a vulnerability" |
| 2. One iPhone, one Android phone, one screen reader                       | Owner                  |               3 | [Table](HUMAN_VALIDATION.md) filled in           |
| 3. Security professional reads scenarios and advice; lawyer reads letters | Owner to find them     |               5 | Remarks handled                                  |
| 4. Ten people, AfterLeak against free search                              | Owner                  |               6 | Raw results published                            |
| 5. Thirty French letters given with consent, labelled by two people       | Owner, then two people |               4 | Agreement of at least 0.80                       |
| 6. Learn to find data names from part of these letters                    | Engine                 |               7 | Critical misses at 1% on the rest                |
| 7. Fewer useless questions, invented exposures below 2%                   | Engine                 |               3 | Measured on new sealed texts                     |
| 8. Unit tests catch 80% of deliberate faults                              | Tests                  |               1 | Measured                                         |

Step 6 must wait for step 5: labels made by AI agents would teach the engine their own mistakes, and would still not count as proof.

**What not to do again:** add words after each test. On unseen texts it brought nothing ([proof](BENCHMARK_RESULTS.md#what-we-learned)).

To resume: [tasks](AGENT_TASKS.md), [log](ITERATION_LOG.md), [defects](REMAINING_DEFECTS.md), [release steps](RELEASE_CHECKLIST.md).
