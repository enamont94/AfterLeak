# Road to version 1.0

23 December 2026. **Not ready.** Version 0.7.0-beta.1 is a public beta.

| Condition                                               | State                                                                        | Blocks 1.0 |
| ------------------------------------------------------- | ---------------------------------------------------------------------------- | :--------: |
| F1 of at least 95% on an unseen corpus                  | **No.** 91.8% fictional, 84.4% misleading ([benchmark](BENCHMARK_REPORT.md)) |    Yes     |
| No exposed data shown as excluded without agreement     | Yes, by design. Wrong proposals remain: 8 in 1,196 exposures                 |     No     |
| 95% of exposed sign-in secrets shown                    | **No.** 92.3%                                                                |    Yes     |
| 95% of scams warned                                     | **No.** 91%, or 99% counting doubts                                          |    Yes     |
| People understand and answer the questions              | **Unknown.** No user test                                                    |    Yes     |
| Advice and letters reviewed by professionals            | **No**                                                                       |    Yes     |
| Real French notices tested                              | **No.** The public letters used are American                                 |    Yes     |
| Labels checked by people                                | **No.** All were made by AI agents                                           |    Yes     |
| Chromium, Firefox and WebKit engines                    | Yes, on every push                                                           |     No     |
| Real iPhone, Mac, Android, screen readers               | **No.** [Protocol ready](OPERATIONS.md#after-deployment)                     |    Yes     |
| No known critical security defect                       | Yes, by internal [audit](SECURITY_AUDIT.md)                                  |     No     |
| Independent security review                             | **No**                                                                       |    Yes     |
| Origin of the model's training data checked by a lawyer | **No** ([caution](ENGINE_V4_ARCHITECTURE.md#licence-caution))                |    Yes     |

## Shortest path

1. Check the site on one iPhone and one Android phone: 20 minutes each.
2. Ask one security or privacy professional and one lawyer, with the [review pack](PROFESSIONAL_REVIEW.md).
3. Run the [20-person test](USER_VALIDATION.md).
4. Collect real French notices from volunteers who agree, anonymized, labelled by people.
5. Fix, then measure on those notices. Decide.

More engine work before step 4 would only improve the score on invented texts.
