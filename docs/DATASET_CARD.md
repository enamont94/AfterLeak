# Dataset card

Texts used to build and measure AfterLeak, in [evaluation/](../evaluation). Format: `language|labels|text`, or `language|scam or genuine|text`.

| Set                                                                                                                    | Texts | Origin                                                            | Role now                                                  |
| ---------------------------------------------------------------------------------------------------------------------- | ----: | ----------------------------------------------------------------- | --------------------------------------------------------- |
| Notices up to version 0.6: `development` 1 to 9, `held-out`, `blind2`, `final` 1 to 6, `validation-1`, `adversarial-1` | 2,493 | Fictional, written by AI agents                                   | Training and validation                                   |
| `development-10`                                                                                                       |   300 | Fictional, on the 47 new categories                               | Training and validation                                   |
| **`final-7`**                                                                                                          |   200 | Fictional, sealed                                                 | Test of 0.7, now development                              |
| **`adversarial-2`**                                                                                                    |   180 | Fictional, written to mislead, sealed                             | Test of 0.7, now development                              |
| **`mfa-1`**                                                                                                            |   120 | Fictional, sign-in secrets, sealed                                | Test of 0.7, now development                              |
| **`final-8`**                                                                                                          |   200 | Fictional, sealed                                                 | Test of 0.8, now development                              |
| **`adversarial-3`**                                                                                                    |   120 | Fictional, written to mislead, sealed                             | Test of 0.8, now development                              |
| **`final-9`**                                                                                                          |   120 | Fictional, a third are long announcements, sealed                 | Test of 0.8.1, now development                            |
| **`real-5`**                                                                                                           |    61 | Public letters filed with the California Attorney General, sealed | Test of 0.8.1, now development                            |
| **`real-fr-2`**                                                                                                        |     8 | Public French-language announcements, sealed                      | Test of 0.8.1, now development                            |
| `real-fr-1`                                                                                                            |     8 | Same kind                                                         | Test of 0.8, now development                              |
| `scam-1`, `scam-dev-2` to `4`                                                                                          | 1,278 | Fictional messages, half scams                                    | Training of the scam reader                               |
| **`scam-2`**                                                                                                           |   200 | Fictional messages, half scams, sealed                            | Independent test of 0.7                                   |
| `final-10`, `final-11`, `real-6`                                                                                       |   178 | 160 fictional notices, 18 Californian letters, sealed             | Test of 0.8.3, now development                            |
| `final-12fr`, `final-12en`                                                                                             |   160 | Fictional, sealed                                                 | First test of 0.9, now development                        |
| `real-7`, `real-fr-3`                                                                                                  |    45 | 24 Californian letters, 21 French-language public texts, sealed   | First test of 0.9, now development                        |
| **`final-13fr`, `final-13en`**                                                                                         |   160 | Fictional, sealed                                                 | Final test of 0.9, now spent                              |
| **`real-8`**                                                                                                           |    18 | Californian letters, sealed                                       | Final test of 0.9, now spent                              |
| Older real letters                                                                                                     |   114 | Public letters filed with the California Attorney General         | 63 for training, 16 for validation, 35 to follow progress |

- **Fictional names only.** No real person's data. Links use reserved domains.
- **The real letters are not redistributed.** Their [addresses](../evaluation/REAL_SOURCES.tsv) and the [labels](../evaluation/real-labels.tsv) of the last 35 are. For the new tests, links and both sets of labels: [letters](../evaluation/real-5.tsv), [announcements](../evaluation/real-fr-2.tsv); for 0.9, [real-7](../evaluation/real-7.tsv), [real-8](../evaluation/real-8.tsv), [real-fr-3](../evaluation/real-fr-3.tsv).
- **Fingerprints:** [SEALED](../evaluation/SEALED) was committed before each test, [SHA256SUMS](../evaluation/SHA256SUMS) is checked by CI. [Protocol](../evaluation/PROTOCOL-9.md).
- **Licence:** MIT for the fictional texts and labels.

## Limits

- **Every label was made by an AI agent.** Two of them agreed at 99.6% on `final-6`, but they can share the same mistakes. On the new real texts, two agents agreed at 95% and 89%. No person has checked them.
- **Real texts are few.** 235 American letters and 37 French-language public texts were read over all versions, some of them for training. The goal of 200 real notices was set for texts labelled by people: we have none. We have no personal letter in French.
- **Older sets only know 46 categories.** They cannot show whether the newer ones are read correctly.
- Fictional notices are shorter and cleaner than real ones, so scores on them are flattering.
- Languages are roughly balanced between French and English. Mixed texts are rare.
