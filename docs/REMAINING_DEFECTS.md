# Remaining defects

Known on 22 December 2026. P1 items block version 1.0.

| ID  | Priority | Defect                                                                                                             | What limits the harm                              | Next step                                                |
| --- | -------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- | -------------------------------------------------------- |
| R1  | P1       | About one status in five is wrong on unseen notices; the 95% target is missed                                      | Review screen, visible warning, manual correction | Decide after the pilot: better model or simple checklist |
| R2  | P1       | Exposed data can still be shown as excluded (2 of 120 notices with engine 3.4; 3.5 not measured)                   | Sentence shown for every exclusion                | New sealed corpus, written by people                     |
| R3  | P1       | No user has tested the product                                                                                     | None                                              | [Pilot](USER_VALIDATION.md)                              |
| R4  | P1       | No security, privacy or legal professional has reviewed the advice and letters                                     | Official sources, visible limits                  | [Questionnaires](PROFESSIONAL_REVIEW.md)                 |
| R5  | P2       | The scam detector misses scams and may flag real notices                                                           | Always says it proves nothing                     | Test on published scam examples                          |
| R6  | P2       | Procedures cover mainly France, a little of the EU and one US step                                                 | Country choice and a message                      | Contributions by country                                 |
| R7  | P2       | Scanned PDFs, images and DOCX are not read                                                                         | Clear message                                     | Wait for demand                                          |
| R8  | P2       | Letters are not kept in the saved case                                                                             | Stated on screen                                  | Add if users ask                                         |
| R9  | P2       | Cybermalveillance.gouv.fr refuses automated checks, so its pages were read through search results and its PDF only | Date shown                                        | Manual check by the maintainer                           |
| R10 | P2       | No test on Safari, Firefox or with a real screen reader                                                            | Standard HTML controls, axe                       | Manual session                                           |
| R11 | P2       | Style policy allows inline styles                                                                                  | No HTML sink                                      | See S07                                                  |
| R12 | P3       | Private vulnerability reporting is off on GitHub                                                                   | Fallback in SECURITY.md                           | One setting for the owner                                |

Also read [known limitations](KNOWN_LIMITATIONS.md), which are choices rather than defects.
