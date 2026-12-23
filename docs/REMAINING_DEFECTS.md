# Remaining defects

Known on 22 December 2026, version 0.6.0-beta.1. P1 items block version 1.0.

## The twelve defects of 0.5.0

| ID  | Priority | Defect                                             | Status                 | Proof, and what is left                                                                                                                                                                                 |
| --- | -------- | -------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | P1       | Reading accuracy below 95%                         | **Open**, reduced      | Cause: rules cannot foresee every wording and mistook advice for facts. Now 94.99% on fictional notices, 85.99% misleading, 78.34% real, against 76.48, 70.04 and 37.79% ([benchmark](history/BENCHMARK_V4.md)) |
| R2  | P1       | Exposed data shown as excluded                     | **Open**, reduced      | No exclusion is applied without the person's agreement (`tests/reader.test.mjs`). Wrong proposals remain: 3 in 748, 15 in 231, 0 in 172 exposures                                                       |
| R3  | P1       | No user test                                       | **Open**               | Needs people. [Protocol](USER_VALIDATION.md) ready                                                                                                                                                      |
| R4  | P1       | No professional review                             | **Open**               | Needs people. [Review pack](PROFESSIONAL_REVIEW.md) ready                                                                                                                                               |
| R5  | P2       | Scams missed                                       | **Open**, now measured | 37 of 100 unseen scams flagged; 5 of 100 real notices flagged by mistake (`research/scams.mjs`). The screen says so and asks one question that triggers the safe path (browser check `asked`)           |
| R6  | P2       | Procedures mainly for France                       | **Open**               | A choice of scope, shown on screen                                                                                                                                                                      |
| R7  | P2       | Scanned PDFs, images and DOCX not read             | **Open**               | A choice of scope; clear message, tested in three browser engines                                                                                                                                       |
| R8  | P2       | Letters lost from the saved case                   | **Closed**             | Kept in the encrypted case; browser check `vault`                                                                                                                                                       |
| R9  | P2       | Cybermalveillance.gouv.fr refuses automated checks | **Open**               | Manual check by the maintainer                                                                                                                                                                          |
| R10 | P2       | One browser tested                                 | **Open**, reduced      | Firefox and WebKit engines run on every push; one layout defect found and fixed. Real Safari, phones and screen readers remain ([details](BROWSER_COMPATIBILITY.md))                                    |
| R11 | P2       | Inline styles allowed by the policy                | **Closed**             | Policy without `'unsafe-inline'`; privacy test and browser checks run under it                                                                                                                          |
| R12 | P3       | Private vulnerability reporting off                | **Open**               | One GitHub setting, owner only                                                                                                                                                                          |

## New defects

| ID  | Priority | Defect                                                                                                                           | What limits the harm                   | Next step                               |
| --- | -------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | --------------------------------------- |
| R13 | P1       | On real letters, one item in four decided without a question is wrong                                                            | Sentence shown, correction in one tap  | Real notices labelled by people         |
| R14 | P1       | Accuracy on real French notices is unknown                                                                                       | Stated in the README                   | Volunteers' notices                     |
| R15 | P1       | Known misreadings: "neither A nor B, but C", item named last, exception in a list, double negation, corrections, tables by group | Always asked first                     | Fix, then a new sealed corpus           |
| R16 | P1       | All labels come from AI agents                                                                                                   | Two blind annotators, 99.6% agreement  | Human check of a sample                 |
| R17 | P2       | The terms behind the base model's original training data are unclear for commercial reuse                                        | Written in the documentation           | Lawyer, or retraining from another base |
| R18 | P2       | The reader is a 40 MB download, slow on a weak processor (7 to 16 s for a long letter)                                           | Optional; rules work without it        | Test on real phones                     |
| R19 | P2       | People may confirm a wrong exclusion without reading                                                                             | The sentence is shown above the button | Measured in the pilot                   |

Also read [known limitations](KNOWN_LIMITATIONS.md), which are choices rather than defects.
