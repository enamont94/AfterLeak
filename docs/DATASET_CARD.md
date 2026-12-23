# Dataset card

Texts used to build and measure AfterLeak, in [evaluation/](../evaluation). Format: `language|labels|text`, or `language|scam or genuine|text`.

| Set                                                                                                                    | Texts | Origin                                                    | Role now                                                  |
| ---------------------------------------------------------------------------------------------------------------------- | ----: | --------------------------------------------------------- | --------------------------------------------------------- |
| Notices up to version 0.6: `development` 1 to 9, `held-out`, `blind2`, `final` 1 to 6, `validation-1`, `adversarial-1` | 2,493 | Fictional, written by AI agents                           | Training and validation                                   |
| `development-10`                                                                                                       |   300 | Fictional, on the 47 new categories                       | Training and validation                                   |
| **`final-7`**                                                                                                          |   200 | Fictional, sealed                                         | Test of 0.7, now development                              |
| **`adversarial-2`**                                                                                                    |   180 | Fictional, written to mislead, sealed                     | Test of 0.7, now development                              |
| **`mfa-1`**                                                                                                            |   120 | Fictional, sign-in secrets, sealed                        | Test of 0.7, now development                              |
| **`final-8`**                                                                                                          |   200 | Fictional, sealed                                         | Independent test of 0.8                                   |
| **`adversarial-3`**                                                                                                    |   120 | Fictional, written to mislead, sealed                     | Independent test of 0.8                                   |
| `scam-1`, `scam-dev-2` to `4`                                                                                          | 1,278 | Fictional messages, half scams                            | Training of the scam reader                               |
| **`scam-2`**                                                                                                           |   200 | Fictional messages, half scams, sealed                    | Independent test of 0.7                                   |
| Real breach letters                                                                                                    |   114 | Public letters filed with the California Attorney General | 63 for training, 16 for validation, 35 to follow progress |

- **Fictional names only.** No real person's data. Links use reserved domains.
- **The real letters are not redistributed.** Their [addresses](../evaluation/REAL_SOURCES.tsv) and the [labels](../evaluation/real-labels.tsv) of the last 35 are.
- **Fingerprints:** [SEALED](../evaluation/SEALED) was committed before each test, [SHA256SUMS](../evaluation/SHA256SUMS) is checked by CI. [Protocol](../evaluation/PROTOCOL-6.md).
- **Licence:** MIT for the fictional texts and labels.

## Limits

- **Every label was made by an AI agent.** Two of them agreed at 99.6% on `final-6`, but they can share the same mistakes. No person has checked them.
- **Real texts are few.** The goal of 200 real notices is not reached: 114 American letters, and 8 French-language public announcements ([links and labels](../evaluation/real-fr-1.tsv), texts not copied). We have no personal letter in French.
- **Older sets only know 46 categories.** They cannot show whether the newer ones are read correctly.
- Fictional notices are shorter and cleaner than real ones, so scores on them are flattering.
- Languages are roughly balanced between French and English. Mixed texts are rare.
