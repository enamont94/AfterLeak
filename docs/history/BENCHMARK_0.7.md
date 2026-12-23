# Benchmark of version 0.7 (superseded)

23 December 2026. Engine frozen at commit `bacc601`, scam reader at `9bc2aac`. Three corpora were written blind, sealed, then opened once. The rules were set beforehand in the [protocol](../../evaluation/PROTOCOL-5.md); fingerprints are in [SEALED](../../evaluation/SEALED). Nothing was tuned afterwards.

## Verdict

**The 95% goal is missed.** The version stays a beta.

| Goal                                  | Result with the precise reader                                                  | Reached?                     |
| ------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------- |
| Macro-F1 of 95% on unseen notices     | 84.3% by category, 87.7% by status (micro-F1: 91.8%)                            | **No**                       |
| 95% of exposed sign-in secrets shown  | 92.3% (120 of 130, interval 86.4 to 95.8); 86.9% with the right status          | **No**                       |
| 95% of scams warned                   | 91 of 100 (83.8 to 95.2); 99 of 100 warned or doubted                           | **No** for the warning alone |
| Few genuine messages warned           | 4 of 100; 10 of 100 warned or doubted                                           | No target was set            |
| No swap in the critical negation list | 30 sentences of 30 right (`tests/audit.test.mjs`). They were known while fixing | Yes, **not independent**     |

| Corpus, micro-F1                        | Rules alone | Precise reader | 95% interval | Version 0.6, same 46 categories | Version 0.7, same 46 categories |
| --------------------------------------- | ----------: | -------------: | -----------: | ------------------------------: | ------------------------------: |
| `final-7`, 200 fictional notices        |        76.6 |       **91.8** |    90.0–93.3 |                            91.9 |                            92.8 |
| `adversarial-2`, 180 misleading notices |        68.9 |       **84.4** |    80.6–88.5 |                            82.5 |                            83.1 |
| `mfa-1`, 120 notices on sign-in secrets |        78.2 |       **90.2** |    86.5–93.6 |                            87.1 |                            92.1 |

- **Little progress on reading.** The gain over 0.6 is 0.6 to 5 points, inside the intervals. The real gain is elsewhere: 93 categories instead of 46, and scams.
- **Not comparable with the 94.99% of 0.6:** another corpus, with twice as many categories. On the same texts, version 0.6 gets 91.9%.
- **Exposed data proposed as excluded:** 1 of 727, 7 of 230, 0 of 239. Never applied without the person's agreement.
- **Exposed data never shown:** 43 of 727, 11 of 230, 12 of 239. This is the main remaining danger. The review screen therefore lets people add any item.
- **Weakest categories:** family, identity, transactions, preferences and birth certificate. Most have only two to eight examples: their figures are fragile.

## Real letters

35 public American letters, opened for version 0.6: **no longer independent**, though never used for training. On the 46 categories labelled then: micro-F1 77.6 (72.9 to 80.8), against 78.3 published for 0.6. **No progress.** One item in four decided without a question is still wrong. They are not labelled for the newer categories. **No real French notice has been tested.**

## A retrained model, rejected

A fourth model was trained with the 47 new categories and compared with the current one on development data, before the sealed corpora were opened. Micro-F1, same policy:

| Set                      | Current model | Retrained |
| ------------------------ | ------------: | --------: |
| `validation-1`           |          94.7 |      93.7 |
| Real letters, first set  |          76.7 |      76.7 |
| Real letters, second set |          77.6 |      77.3 |
| `development-10`         |          90.7 |      90.7 |

No gain, and four wrong exclusions proposed instead of one on `validation-1`. The current model stays: it reads the name of a category from the text, so it handles new ones without retraining.

## Scams

`scam-2`: 100 scams and 100 genuine messages, half French, half English, sealed, opened once.

|                  | Warned | Warned or doubted | Rules of 0.6 |
| ---------------- | -----: | ----------------: | -----------: |
| Scams, French    |  45/50 |             49/50 |        13/50 |
| Scams, English   |  46/50 |             50/50 |        19/50 |
| Genuine, French  |   4/50 |              6/50 |         3/50 |
| Genuine, English |   0/50 |              4/50 |         3/50 |

Cause of the old failures: the rules looked for fixed phrases, and scams reword them. A small model now weighs the wording. It was trained on fictional scams: **real ones may be harder**.

## How to read it

- **Micro-F1:** category and status must both be right. **Macro-F1** gives each category or status the same weight. **Decision F1** treats "unknown" and "not mentioned" alike. **Exposure F1** only asks whether an item is reported or possible.
- **Intervals** are 95%: 1,000 draws of whole notices, or Wilson for simple counts.
- Letters in the matrices: C reported, P possible, X excluded, U no claim, D contradictory, - not mentioned.
- **All texts and labels, except the real letters, were made by AI agents.** No person checked them.

Reproduce with `research/dump.mjs`, `predict.mjs`, `report.mjs`, `recall.mjs` and `scams.mjs`.

## Details: final-7

200 notices, 885 labels, 727 exposures declared or possible.

| Engine                          |  Micro-F1 | 95% interval | Precision | Recall | Macro-F1, statuses | Macro-F1, categories | Decision F1 | Exposure F1 | Notices fully right |
| ------------------------------- | --------: | -----------: | --------: | -----: | -----------------: | -------------------: | ----------: | ----------: | ------------------: |
| Rules, person confirms          | **76.59** |    73.1–80.6 |      76.5 |   76.7 |               68.6 |                 70.0 |        82.0 |        86.1 |                48.0 |
| Precise reader, person confirms | **91.79** |    90.0–93.3 |      92.0 |   91.6 |               87.7 |                 84.3 |        92.8 |        94.4 |                61.5 |

| Engine                          | Exposures proposed as excluded | Exposures not shown | Wrongly assumed exposures | Questions per notice | Decided without a question | Right when decided alone |
| ------------------------------- | -----------------------------: | ------------------: | ------------------------: | -------------------: | -------------------------: | -----------------------: |
| Rules, person confirms          |                              4 |                  41 |                        39 |                 1.74 |                      60.9% |                    88.2% |
| Precise reader, person confirms |                              1 |                  43 |                        25 |                 0.76 |                      82.9% |                    93.8% |

F1 by status:

| Engine                          | Reported | Possible | Excluded | No claim | Contradictory |
| ------------------------------- | -------: | -------: | -------: | -------: | ------------: |
| Rules, person confirms          |     84.1 |     61.3 |     80.7 |     34.5 |          82.3 |
| Precise reader, person confirms |     93.4 |     83.9 |     94.6 |     79.1 |          87.5 |

Confusion, Rules, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** | 528 |  21 |   4 |  79 |   0 |  36 |
| **P** |   6 |  34 |   0 |   7 |   0 |   4 |
| **X** |   5 |   2 |  75 |  18 |   2 |   3 |
| **U** |  17 |   0 |   1 |  35 |   0 |   0 |
| **D** |   0 |   0 |   0 |   0 |   7 |   1 |
| **-** |  32 |   3 |   1 |  11 |   0 |     |

Confusion, Precise reader, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** | 607 |  12 |   1 |   9 |   1 |  38 |
| **P** |   0 |  47 |   0 |   0 |   0 |   4 |
| **X** |   5 |   0 |  97 |   0 |   0 |   3 |
| **U** |   0 |   0 |   0 |  53 |   0 |   0 |
| **D** |   0 |   0 |   0 |   0 |   7 |   1 |
| **-** |  20 |   2 |   2 |  19 |   0 |     |

By language, micro-F1:

| Engine                          |                           en |                           fr |                          mix |
| ------------------------------- | ---------------------------: | ---------------------------: | ---------------------------: |
| Rules, person confirms          | 68.5 (58.7–76.2, 90 notices) | 82.0 (76.5–86.9, 98 notices) | 87.9 (74.3–97.3, 12 notices) |
| Precise reader, person confirms | 90.4 (86.2–93.8, 90 notices) | 93.1 (90.6–95.2, 98 notices) | 90.1 (77.7–98.9, 12 notices) |

Compared with version 0.6, on the 46 categories it knew:

| Version                     | Micro-F1 | 95% interval | Decision F1 | Exposures proposed as excluded | Exposures not shown |
| --------------------------- | -------: | -----------: | ----------: | -----------------------------: | ------------------: |
| Version 0.6, rules          |     75.9 |    71.3–80.1 |        81.6 |                              5 |                  36 |
| Version 0.7, rules          |     78.5 |    75.0–83.0 |        83.8 |                              4 |                  30 |
| Version 0.6, precise reader |     91.9 |    89.6–93.5 |        92.2 |                              1 |                  38 |
| Version 0.7, precise reader |     92.8 |    90.7–94.3 |        93.2 |                              1 |                  32 |

Calibration of the precise reader: average gap of 3.2 points between its score and the share of right answers.

| Average score | Answers | Right |
| ------------: | ------: | ----: |
|         46.7% |       4 |  0.0% |
|         60.3% |      29 | 51.7% |
|         75.3% |      23 | 56.5% |
|         86.6% |      33 | 66.7% |
|         93.5% |      71 | 84.5% |
|         96.2% |     722 | 97.1% |

<details><summary>F1 by category</summary>

| Category     | Labels | Rules | Precise reader |
| ------------ | -----: | ----: | -------------: |
| absences     |      2 |  50.0 |          100.0 |
| address      |     52 |  81.9 |           95.2 |
| apikey       |      4 |  75.0 |          100.0 |
| appointments |      3 |  60.0 |           60.0 |
| balance      |      5 |  36.4 |           90.9 |
| bank         |     19 |  68.6 |           91.4 |
| benefits     |      2 |   0.0 |           66.7 |
| bic          |      1 | 100.0 |          100.0 |
| biometric    |      2 | 100.0 |          100.0 |
| birthcert    |      2 | 100.0 |           50.0 |
| birthdate    |     45 |  84.4 |           95.6 |
| birthplace   |      2 |  50.0 |          100.0 |
| calls        |      2 | 100.0 |          100.0 |
| card         |     20 |  75.0 |           95.0 |
| cardpartial  |      2 |  50.0 |          100.0 |
| claim        |      4 |  57.1 |           85.7 |
| contacts     |      2 |  33.3 |           66.7 |
| contract     |      4 | 100.0 |           75.0 |
| creditscore  |      2 |  50.0 |           50.0 |
| customerid   |      4 |  50.0 |           75.0 |
| cv           |      2 | 100.0 |          100.0 |
| cvv          |      5 | 100.0 |          100.0 |
| device       |      4 |  57.1 |           85.7 |
| disability   |      2 |  66.7 |           66.7 |
| email        |    116 |  75.5 |           98.7 |
| emergency    |      3 |  80.0 |           80.0 |
| employeeid   |      7 |  85.7 |          100.0 |
| employer     |      5 |  57.1 |           57.1 |
| evaluation   |      2 |  80.0 |           80.0 |
| expiry       |      4 |  85.7 |           85.7 |
| family       |      5 |  37.5 |           15.4 |
| firstname    |     54 |  94.4 |          100.0 |
| gender       |      2 |  66.7 |           66.7 |
| genetic      |      2 | 100.0 |          100.0 |
| grades       |      4 |  50.0 |          100.0 |
| hash         |      4 | 100.0 |          100.0 |
| health       |     14 |  52.2 |           78.3 |
| history      |      2 |  66.7 |           66.7 |
| iban         |     23 |  87.0 |           91.3 |
| idcard       |      4 |  50.0 |           50.0 |
| identity     |      3 |   0.0 |           28.6 |
| income       |      8 |  70.6 |           82.3 |
| insurance    |      4 |  75.0 |          100.0 |
| intimate     |      5 |  40.0 |          100.0 |
| invoice      |      4 |  50.0 |           75.0 |
| ip           |      9 |  77.8 |          100.0 |
| jobtitle     |      3 |  66.7 |          100.0 |
| judicial     |      2 |  40.0 |           80.0 |
| licence      |      3 | 100.0 |          100.0 |
| loan         |      3 | 100.0 |          100.0 |
| location     |      8 |  46.1 |           61.5 |
| logs         |      2 | 100.0 |          100.0 |
| loyalty      |      3 |  66.7 |          100.0 |
| mac          |      2 |  50.0 |          100.0 |
| messages     |      6 |  60.0 |           80.0 |
| mutual       |      2 |  80.0 |           50.0 |
| name         |    145 |  82.8 |           99.3 |
| nationality  |      2 | 100.0 |          100.0 |
| otp          |      4 |  75.0 |          100.0 |
| passkey      |      2 | 100.0 |          100.0 |
| passport     |      6 | 100.0 |           83.3 |
| password     |     46 |  78.3 |           95.7 |
| payslip      |      3 | 100.0 |           66.7 |
| phone        |     43 |  80.0 |           89.4 |
| photo        |      8 |  87.5 |          100.0 |
| pin          |      3 |  66.7 |          100.0 |
| preferences  |      3 |  50.0 |           50.0 |
| prescription |      3 | 100.0 |           66.7 |
| privatekey   |      2 |   0.0 |          100.0 |
| proof        |      3 |  57.1 |           57.1 |
| purchases    |      7 |  70.6 |           87.5 |
| question     |      2 | 100.0 |          100.0 |
| recordings   |      2 |  50.0 |          100.0 |
| recovery     |      2 | 100.0 |          100.0 |
| refresh      |      2 | 100.0 |          100.0 |
| residence    |      2 | 100.0 |          100.0 |
| savings      |      2 | 100.0 |          100.0 |
| session      |      2 | 100.0 |          100.0 |
| signature    |      2 | 100.0 |           50.0 |
| social       |      2 |  50.0 |           50.0 |
| software     |      2 |  33.3 |           66.7 |
| ssn          |     34 |  72.7 |           87.9 |
| student      |      5 |  90.9 |           90.9 |
| support      |      2 |  40.0 |           80.0 |
| tax          |      2 |  50.0 |          100.0 |
| token        |      6 | 100.0 |          100.0 |
| totp         |      2 |  66.7 |           66.7 |
| transactions |      2 |   0.0 |           40.0 |
| travel       |      5 |  90.9 |           72.7 |
| username     |      8 |  42.1 |           66.7 |
| vehicle      |      4 |  75.0 |          100.0 |
| wallet       |      2 |   0.0 |          100.0 |
| workaddress  |      3 |  66.7 |          100.0 |

</details>

## Details: adversarial-2

180 notices, 388 labels, 230 exposures declared or possible.

| Engine                          |  Micro-F1 | 95% interval | Precision | Recall | Macro-F1, statuses | Macro-F1, categories | Decision F1 | Exposure F1 | Notices fully right |
| ------------------------------- | --------: | -----------: | --------: | -----: | -----------------: | -------------------: | ----------: | ----------: | ------------------: |
| Rules, person confirms          | **68.92** |    64.0–73.8 |      69.5 |   68.3 |               61.8 |                 70.7 |        72.5 |        80.9 |                47.2 |
| Precise reader, person confirms | **84.38** |    80.6–88.5 |      85.3 |   83.5 |               79.1 |                 83.1 |        84.2 |        89.1 |                67.2 |

| Engine                          | Exposures proposed as excluded | Exposures not shown | Wrongly assumed exposures | Questions per notice | Decided without a question | Right when decided alone |
| ------------------------------- | -----------------------------: | ------------------: | ------------------------: | -------------------: | -------------------------: | -----------------------: |
| Rules, person confirms          |                             14 |                  10 |                        23 |                 1.11 |                      47.8% |                    85.2% |
| Precise reader, person confirms |                              7 |                  11 |                        19 |                 0.78 |                      63.2% |                    87.1% |

F1 by status:

| Engine                          | Reported | Possible | Excluded | No claim | Contradictory |
| ------------------------------- | -------: | -------: | -------: | -------: | ------------: |
| Rules, person confirms          |     79.4 |     72.2 |     63.3 |     49.1 |          45.2 |
| Precise reader, person confirms |     87.2 |     66.7 |     83.6 |     86.1 |          72.0 |

Confusion, Rules, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** | 154 |   2 |  13 |  20 |   6 |   9 |
| **P** |   1 |  13 |   0 |   2 |   0 |   1 |
| **X** |  16 |   2 |  62 |  24 |   9 |   7 |
| **U** |   7 |   0 |   0 |  29 |   0 |   2 |
| **D** |   0 |   1 |   1 |   0 |   7 |   0 |
| **-** |   6 |   1 |   0 |   5 |   0 |     |

Confusion, Precise reader, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** | 174 |   7 |   7 |   3 |   3 |  10 |
| **P** |   1 |  15 |   0 |   0 |   0 |   1 |
| **X** |  12 |   3 |  92 |   2 |   4 |   7 |
| **U** |   2 |   0 |   0 |  34 |   0 |   2 |
| **D** |   0 |   0 |   0 |   0 |   9 |   0 |
| **-** |   6 |   3 |   1 |   2 |   0 |     |

By language, micro-F1:

| Engine                          |                           en |                           fr |                           mix |
| ------------------------------- | ---------------------------: | ---------------------------: | ----------------------------: |
| Rules, person confirms          | 68.2 (61.7–75.5, 82 notices) | 67.2 (58.2–75.5, 86 notices) | 90.5 (75.0–100.0, 12 notices) |
| Precise reader, person confirms | 83.5 (78.4–89.7, 82 notices) | 84.5 (78.4–89.9, 86 notices) | 90.5 (75.0–100.0, 12 notices) |

Compared with version 0.6, on the 46 categories it knew:

| Version                     | Micro-F1 | 95% interval | Decision F1 | Exposures proposed as excluded | Exposures not shown |
| --------------------------- | -------: | -----------: | ----------: | -----------------------------: | ------------------: |
| Version 0.6, rules          |     65.3 |    59.2–72.4 |        67.5 |                             13 |                   8 |
| Version 0.7, rules          |     65.9 |    59.8–72.8 |        68.2 |                             13 |                   7 |
| Version 0.6, precise reader |     82.5 |    78.0–87.4 |        81.9 |                              5 |                   9 |
| Version 0.7, precise reader |     83.1 |    78.3–88.0 |        82.3 |                              5 |                   8 |

Calibration of the precise reader: average gap of 7.9 points between its score and the share of right answers.

| Average score | Answers | Right |
| ------------: | ------: | ----: |
|         43.9% |       5 | 20.0% |
|         58.2% |      11 | 54.5% |
|         74.0% |      10 | 40.0% |
|         85.4% |      15 | 80.0% |
|         93.6% |      52 | 69.2% |
|         96.3% |     287 | 92.3% |

<details><summary>F1 by category</summary>

| Category     | Labels | Rules | Precise reader |
| ------------ | -----: | ----: | -------------: |
| absences     |      3 | 100.0 |          100.0 |
| address      |     14 |  69.0 |           82.8 |
| apikey       |      2 |  50.0 |          100.0 |
| appointments |      2 |  50.0 |           50.0 |
| balance      |      2 |  80.0 |           80.0 |
| bank         |      9 |  88.9 |           88.9 |
| benefits     |      2 |  66.7 |           66.7 |
| bic          |      1 | 100.0 |          100.0 |
| biometric    |      2 |   0.0 |           50.0 |
| birthcert    |      2 |  50.0 |          100.0 |
| birthdate    |     13 |  69.6 |           87.0 |
| birthplace   |      3 |  50.0 |           50.0 |
| calls        |      3 |  66.7 |          100.0 |
| card         |     18 |  47.1 |           82.3 |
| cardpartial  |      2 |   0.0 |          100.0 |
| claim        |      2 | 100.0 |          100.0 |
| contacts     |      2 | 100.0 |          100.0 |
| contract     |      2 | 100.0 |           50.0 |
| creditscore  |      2 | 100.0 |          100.0 |
| customerid   |      3 |  66.7 |           66.7 |
| cv           |      3 | 100.0 |          100.0 |
| cvv          |      5 |  60.0 |          100.0 |
| device       |      2 |  50.0 |           50.0 |
| disability   |      2 | 100.0 |          100.0 |
| email        |     31 |  72.1 |           83.3 |
| emergency    |      2 | 100.0 |          100.0 |
| employeeid   |      2 | 100.0 |          100.0 |
| employer     |      2 | 100.0 |          100.0 |
| evaluation   |      3 | 100.0 |          100.0 |
| expiry       |      3 |  40.0 |           80.0 |
| family       |      2 |  66.7 |           66.7 |
| firstname    |      3 | 100.0 |          100.0 |
| gender       |      2 | 100.0 |          100.0 |
| genetic      |      2 |  50.0 |           50.0 |
| grades       |      4 |  57.1 |           57.1 |
| hash         |      3 |  50.0 |            0.0 |
| health       |      9 |  66.7 |           88.9 |
| history      |      2 | 100.0 |          100.0 |
| iban         |     11 |  81.8 |           90.9 |
| idcard       |      6 |  36.4 |           72.7 |
| identity     |      1 |  66.7 |           66.7 |
| income       |      3 |  57.1 |           57.1 |
| insurance    |      2 |  50.0 |           50.0 |
| intimate     |      2 |   0.0 |           50.0 |
| invoice      |      2 | 100.0 |          100.0 |
| ip           |      4 |  75.0 |           50.0 |
| jobtitle     |      2 |  80.0 |           80.0 |
| judicial     |      2 |  50.0 |          100.0 |
| licence      |      3 |   0.0 |           33.3 |
| loan         |      3 |  66.7 |          100.0 |
| location     |      2 |  50.0 |          100.0 |
| logs         |      2 | 100.0 |          100.0 |
| loyalty      |      2 |  66.7 |            0.0 |
| mac          |      1 | 100.0 |          100.0 |
| messages     |      5 |  60.0 |           80.0 |
| mutual       |      2 | 100.0 |          100.0 |
| name         |     20 |  71.4 |           95.2 |
| nationality  |      2 | 100.0 |          100.0 |
| otp          |      2 |  66.7 |           66.7 |
| passkey      |      1 | 100.0 |          100.0 |
| passport     |      7 |  57.1 |           85.7 |
| password     |     23 |  59.6 |           80.8 |
| payslip      |      6 |  83.3 |           83.3 |
| phone        |     19 |  76.9 |           97.4 |
| photo        |      5 |  90.9 |           90.9 |
| pin          |      3 |  40.0 |           80.0 |
| preferences  |      3 | 100.0 |          100.0 |
| prescription |      2 | 100.0 |          100.0 |
| privatekey   |      2 |  50.0 |          100.0 |
| proof        |      3 |   0.0 |           66.7 |
| purchases    |      4 | 100.0 |           75.0 |
| question     |      2 | 100.0 |           50.0 |
| recordings   |      3 |  40.0 |           80.0 |
| recovery     |      2 |   0.0 |          100.0 |
| refresh      |      2 | 100.0 |          100.0 |
| residence    |      2 |  50.0 |          100.0 |
| savings      |      2 | 100.0 |          100.0 |
| session      |      2 | 100.0 |          100.0 |
| signature    |      2 |  50.0 |          100.0 |
| social       |      2 | 100.0 |          100.0 |
| software     |      1 | 100.0 |          100.0 |
| ssn          |     11 |  63.6 |           90.9 |
| student      |      3 | 100.0 |          100.0 |
| support      |      2 | 100.0 |          100.0 |
| tax          |      2 | 100.0 |          100.0 |
| token        |      2 | 100.0 |          100.0 |
| totp         |      2 |  50.0 |           50.0 |
| transactions |      3 |  66.7 |           66.7 |
| travel       |      3 |  66.7 |          100.0 |
| username     |      6 |  36.4 |           54.5 |
| vehicle      |      2 |   0.0 |           50.0 |
| wallet       |      2 |  50.0 |          100.0 |
| workaddress  |      2 | 100.0 |          100.0 |

</details>

## Details: mfa-1

120 notices, 316 labels, 239 exposures declared or possible.

| Engine                          |  Micro-F1 | 95% interval | Precision | Recall | Macro-F1, statuses | Macro-F1, categories | Decision F1 | Exposure F1 | Notices fully right |
| ------------------------------- | --------: | -----------: | --------: | -----: | -----------------: | -------------------: | ----------: | ----------: | ------------------: |
| Rules, person confirms          | **78.16** |    72.1–83.6 |      78.2 |   78.2 |               75.9 |                 68.7 |        83.5 |        86.3 |                60.8 |
| Precise reader, person confirms | **90.19** |    86.5–93.6 |      90.2 |   90.2 |               88.4 |                 86.0 |        92.8 |        92.8 |                72.5 |

| Engine                          | Exposures proposed as excluded | Exposures not shown | Wrongly assumed exposures | Questions per notice | Decided without a question | Right when decided alone |
| ------------------------------- | -----------------------------: | ------------------: | ------------------------: | -------------------: | -------------------------: | -----------------------: |
| Rules, person confirms          |                              0 |                  12 |                        15 |                 1.01 |                      61.7% |                    90.3% |
| Precise reader, person confirms |                              0 |                  12 |                        10 |                 0.61 |                      76.9% |                    94.2% |

F1 by status:

| Engine                          | Reported | Possible | Excluded | No claim | Contradictory |
| ------------------------------- | -------: | -------: | -------: | -------: | ------------: |
| Rules, person confirms          |     85.0 |     76.7 |     80.0 |     45.5 |          92.3 |
| Precise reader, person confirms |     93.1 |     86.2 |     94.8 |     67.7 |         100.0 |

Confusion, Rules, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** | 162 |   2 |   0 |  26 |   0 |   9 |
| **P** |   3 |  23 |   0 |   5 |   0 |   3 |
| **X** |   2 |   0 |  36 |   7 |   1 |   3 |
| **U** |   1 |   0 |   3 |  20 |   0 |   4 |
| **D** |   0 |   0 |   0 |   0 |   6 |   0 |
| **-** |  14 |   1 |   2 |   2 |   0 |     |

Confusion, Precise reader, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** | 183 |   0 |   0 |   7 |   0 |   9 |
| **P** |   1 |  28 |   0 |   2 |   0 |   3 |
| **X** |   0 |   0 |  46 |   0 |   0 |   3 |
| **U** |   0 |   2 |   0 |  22 |   0 |   4 |
| **D** |   0 |   0 |   0 |   0 |   6 |   0 |
| **-** |  10 |   1 |   2 |   6 |   0 |     |

By language, micro-F1:

| Engine                          |                           en |                           fr |                            mix |
| ------------------------------- | ---------------------------: | ---------------------------: | -----------------------------: |
| Rules, person confirms          | 71.9 (62.9–80.9, 58 notices) | 84.0 (76.3–91.8, 58 notices) |   90.9 (75.0–100.0, 4 notices) |
| Precise reader, person confirms | 88.3 (83.1–92.8, 58 notices) | 91.5 (86.1–96.3, 58 notices) | 100.0 (100.0–100.0, 4 notices) |

Compared with version 0.6, on the 46 categories it knew:

| Version                     | Micro-F1 | 95% interval | Decision F1 | Exposures proposed as excluded | Exposures not shown |
| --------------------------- | -------: | -----------: | ----------: | -----------------------------: | ------------------: |
| Version 0.6, rules          |     78.5 |    70.3–84.5 |        83.3 |                              0 |                   4 |
| Version 0.7, rules          |     82.1 |    74.2–87.9 |        86.9 |                              0 |                   3 |
| Version 0.6, precise reader |     87.1 |    82.1–91.1 |        88.4 |                              1 |                   4 |
| Version 0.7, precise reader |     92.1 |    87.8–95.3 |        93.8 |                              0 |                   3 |

Calibration of the precise reader: average gap of 4.2 points between its score and the share of right answers.

| Average score | Answers | Right |
| ------------: | ------: | ----: |
|         47.3% |       4 |  0.0% |
|         60.4% |      11 | 45.5% |
|         74.7% |       6 | 66.7% |
|         86.6% |      10 | 40.0% |
|         93.6% |      31 | 83.9% |
|         96.2% |     254 | 96.9% |

<details><summary>F1 by category</summary>

| Category     | Labels | Rules | Precise reader |
| ------------ | -----: | ----: | -------------: |
| address      |      2 | 100.0 |          100.0 |
| apikey       |     19 |  75.7 |           86.5 |
| appointments |      1 |  66.7 |           66.7 |
| balance      |      1 | 100.0 |          100.0 |
| bank         |      2 |   0.0 |          100.0 |
| birthdate    |      2 |  50.0 |          100.0 |
| calls        |      2 |  50.0 |          100.0 |
| card         |      1 |   0.0 |          100.0 |
| cardpartial  |      1 |   0.0 |          100.0 |
| customerid   |      2 | 100.0 |          100.0 |
| device       |      2 |  50.0 |          100.0 |
| email        |     36 |  91.7 |           97.2 |
| employeeid   |      1 | 100.0 |          100.0 |
| employer     |      1 |   0.0 |            0.0 |
| family       |      0 |   0.0 |            0.0 |
| firstname    |      2 | 100.0 |          100.0 |
| hash         |     11 |  81.8 |          100.0 |
| iban         |      1 | 100.0 |          100.0 |
| identity     |      0 |   0.0 |            0.0 |
| invoice      |      2 | 100.0 |          100.0 |
| ip           |      4 | 100.0 |          100.0 |
| jobtitle     |      2 | 100.0 |          100.0 |
| location     |      1 | 100.0 |          100.0 |
| logs         |      2 |  80.0 |           80.0 |
| loyalty      |      1 | 100.0 |          100.0 |
| messages     |      2 |  80.0 |           40.0 |
| name         |     14 |  86.7 |           93.3 |
| otp          |     17 |  48.3 |           82.8 |
| passkey      |     17 |  62.1 |           75.9 |
| password     |     15 |  81.3 |           93.8 |
| phone        |      7 |  71.4 |           85.7 |
| photo        |      1 | 100.0 |          100.0 |
| pin          |      4 |  50.0 |          100.0 |
| privatekey   |     17 |  88.2 |           94.1 |
| question     |      4 |  75.0 |          100.0 |
| recovery     |     20 |  76.9 |           92.3 |
| refresh      |     19 |  84.2 |           89.5 |
| session      |     19 |  81.1 |           97.3 |
| software     |      1 |   0.0 |           66.7 |
| token        |     22 |  95.5 |           95.5 |
| totp         |     19 |  70.6 |           82.3 |
| username     |     15 |  80.0 |           80.0 |
| wallet       |      4 |  75.0 |          100.0 |

</details>
