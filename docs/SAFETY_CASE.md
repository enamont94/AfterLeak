# Safety case

What AfterLeak claims about safety, the evidence for it, and what could prove it wrong. Written by the project, on 23 December 2026, for 0.8.1-beta.1, figures updated for 0.8.3-beta.1. **No outside expert has reviewed it.**

**Main claim: used as a beta by an adult who reads the questions, AfterLeak is unlikely to make someone believe that exposed data is safe.** It is not claimed that every exposure is found.

|   # | Claim                                             | Evidence                                                                                                                | What is missing or against it                                                                                                                  |
| --: | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | Data is never declared spared by the engine alone | Built in: every exclusion is a question. `reader.test.mjs`, browser `open-question`                                     | People may click "yes" without reading                                                                                                         |
|   2 | A wrong exclusion is rarely suggested             | 2 of 612 exposures on the sealed texts of 0.8.3, each with a question, then corrected. Earlier: 0 of 808, 1 of 869      | Labels made by AI agents                                                                                                                       |
|   3 | Every conclusion shows its sentence               | 920 of 920 quotes found again in the text; `reader.test.mjs`                                                            | A right quote can be misread                                                                                                                   |
|   4 | Missing data is announced as possible             | The plan says the list may be incomplete; unknown words are listed; any item can be added                               | **19 of 612 exposures never shown, 12 of 192 critical ones**                                                                                   |
|   5 | Doubt leads to a question                         | Policy in `lib/judge.ts`                                                                                                | **On real letters, 39% of answers given without a question differ from the label**, mostly about advice pages or "was" against "may have been" |
|   6 | The advice does no harm                           | Fixed list, no generated text; every page cited by an action read in full or in part; 4 actions rest on common practice | No professional has read it. Pages of 13 actions could not be read ([details](SOURCE_VALIDATION.md))                                           |
|   7 | A letter does not claim an unproven right         | The person chooses the law; unknown country, no law cited; `risk.test.mjs`                                              | No lawyer has read it                                                                                                                          |
|   8 | The notice stays on the device                    | Content policy, requests checked in the browser tests                                                                   | Ordinary logs of the host                                                                                                                      |
|   9 | A hostile notice cannot take control              | Text is never executed; reading is isolated and stopped after 15 s                                                      | No outside audit                                                                                                                               |

## Weakest points

1. **Claim 4.** An exposure that is not shown can leave someone unprotected. The goal of 99% on critical data is missed: 93.8%.
2. **Claim 5.** The tool is surer of itself than it should be on real letters.
3. **Claims 1 and 6** depend on people who have not been asked yet.

## What would make us withdraw automatic reading

- A pilot where people confirm wrong suggestions without reading them.
- A human-labelled set of real French letters where more than 1 critical exposure in 20 is not shown.
- A plan that does no better than an official leaflet.

The fallback already exists: the person ticks the data themselves and gets the same plan.
