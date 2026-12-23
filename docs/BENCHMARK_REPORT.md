# Benchmark of version 0.8

23 December 2026. Engine frozen at commit `6a2bdd6`. Two corpora were written blind, sealed, then opened once. The rules were set beforehand in the [protocol](../evaluation/PROTOCOL-6.md); fingerprints are in [SEALED](../evaluation/SEALED). Nothing was tuned afterwards. The [report of version 0.7](history/BENCHMARK_0.7.md) keeps the corpora on sign-in secrets and scams, not measured again here.

## Verdict

**Safer, not more accurate.** Version 0.8 hides fewer exposures and almost stops proposing "excluded" by mistake. The price is a lower overall score, because it now abstains when a denial is doubtful. **The goals are still missed: the version stays a beta.**

Both corpora together, 320 unseen notices, 869 exposures, with the precise reader:

| Error                                                                     | Version 0.7 |  Version 0.8 |
| ------------------------------------------------------------------------- | ----------: | -----------: |
| Exposed data never shown                                                  |          53 |       **39** |
| Exposed data proposed as excluded                                         |           5 |        **1** |
| Critical exposures missed or proposed as excluded                         |   12 of 129 | **8 of 129** |
| Spared data for which the person now gets a question without a suggestion |    1 of 186 |    29 of 186 |
| Micro-F1                                                                  |    **89.1** |         87.2 |

"Critical" covers passwords, sign-in secrets, bank and card data, identity documents, social security numbers, health and biometric data. The list is in `research/evaluate.mjs`.

| Goal                                      | Result with the precise reader                          | Reached?            |
| ----------------------------------------- | ------------------------------------------------------- | ------------------- |
| Macro-F1 of 95% on unseen notices         | 85.8% by category, 82.4% by status                      | **No**              |
| Critical recall of 99%                    | 94.7% fictional, 91.4% misleading; 93.8% together       | **No**              |
| No critical exposure proposed as excluded | 0 of 129. One less critical item, an email address, was | Yes, on this sample |

| Corpus                                  | Version | Rules alone, micro-F1 | Precise reader, micro-F1 | 95% interval |
| --------------------------------------- | ------- | --------------------: | -----------------------: | -----------: |
| `final-8`, 200 fictional notices        | 0.7     |                  76.0 |                     91.9 |    90.0–93.6 |
|                                         | 0.8     |                  76.0 |                 **91.1** |    88.9–92.9 |
| `adversarial-3`, 120 misleading notices | 0.7     |                  68.3 |                     81.7 |    76.4–85.8 |
|                                         | 0.8     |                  67.0 |                 **77.0** |    71.9–81.3 |

- **Words still missing.** 37 of the 39 hidden exposures were worded in a way the vocabulary does not know. On texts already opened, the new wordings had cut these misses from 66 to 5: that figure flattered the engine, and the sealed texts show the real gain, about one in four.
- **A safety net.** Words that look like data but are not recognized are now listed on the review screen. On the sealed texts, that happens in 25 notices of 320, and in at most 9 cases of the 39 it points at a hidden exposure.
- **Without the precise reader**, wrong exclusions fall from 16 to 6. One of them is a social security number.
- **Small numbers.** The gains are counted in units or tens. They go the same way on both corpora and with both engines, but another sample could give other figures.

## Real letters

35 public American letters, opened for version 0.6: **no longer independent**. On the 46 categories labelled then: micro-F1 76.8, against 77.3 for 0.7 measured the same day with the same tool. 8 exposures of 172 are not shown, as before. **No progress.** About one item in four decided without a question is still wrong.

## First real French texts

Eight public announcements by France Travail and the governments of Quebec and Luxembourg, tested once with the frozen engine. [Labels and links](../evaluation/real-fr-1.tsv); the texts are not copied here. They are announcements to the public, longer and vaguer than a personal letter.

| Measure, precise reader                                        |      0.7 |      0.8 |
| -------------------------------------------------------------- | -------: | -------: |
| Micro-F1 (0.8: 95% interval 27–71)                             |     48.9 | **51.1** |
| Exposures shown                                                | 30 of 36 | 30 of 36 |
| Critical exposures shown (social security numbers)             |   5 of 5 |   5 of 5 |
| Exposed data proposed as excluded                              |        0 |        0 |
| Items reported or questioned although not mentioned as exposed |       14 |       14 |

**This is far below the 91% of fictional notices**, even if eight texts prove little.

- **Seven statuses wrong in one text.** France Travail wrote that data was "likely to be disclosed" after it was viewed: the label says reported, the engine says possible.
- **Six exposures missed**, such as "identifiant France Travail", a device list, a weekly pay amount and vague "professional contact details".
- **Fourteen items too many.** Ordinary sentences of an announcement ("risk evaluation", "commission for access to information", "identity protection offered") are taken for data.
- **Denials lost.** "Never give your password" next to "passwords are not affected" turns a clear exclusion into a question. Safe, but tiring.

The labels were written before the test by the AI assistant that also helps write the code: **they are not independent.** No person checked them. These texts are now development data for 0.9. The engine was not changed after this test.

## Speed

The rules now run away from the page. On a 30,000 character text built to be slow, the longest freeze fell from 1.3 s to about 0.06 s on the test machine. The browser check `analysis-away` fails above 0.4 s. A reading that lasts more than 15 seconds is stopped, and the page says that nothing is concluded.

## A retrained model, rejected

Decided for version 0.7 and still valid: training on more invented texts brought nothing. [Details](history/BENCHMARK_0.7.md#a-retrained-model-rejected).

## Scams

Unchanged since 0.7: 91 of 100 fictional scams warned, 4 of 100 genuine messages warned. [Details](history/BENCHMARK_0.7.md#scams).

## How to read it

- **Micro-F1:** category and status must both be right. **Macro-F1** gives each category or status the same weight. **Decision F1** treats "unknown" and "not mentioned" alike. **Exposure F1** only asks whether an item is reported or possible.
- **Intervals** are 95%: 1,000 draws of whole notices.
- Letters in the matrices: C reported, P possible, X excluded, U no claim, D contradictory, - not mentioned.
- **All texts and labels, except the real letters, were made by AI agents.** No person checked them.

Reproduce with `research/dump.mjs`, `predict.mjs`, `evaluate.mjs` and `report.mjs`.

## Details: final-8

200 notices, 811 labels, 677 exposures declared or possible.

| Engine                          |  Micro-F1 | 95% interval | Precision | Recall | Macro-F1, statuses | Macro-F1, categories | Decision F1 | Exposure F1 | Notices fully right |
| ------------------------------- | --------: | -----------: | --------: | -----: | -----------------: | -------------------: | ----------: | ----------: | ------------------: |
| Rules, person confirms          | **76.03** |    70.8–81.1 |      75.0 |   77.1 |               63.7 |                 74.3 |        82.3 |        86.3 |                47.5 |
| Precise reader, person confirms | **91.09** |    88.9–92.9 |      90.2 |   92.0 |               82.4 |                 85.8 |        93.5 |        94.9 |                61.0 |

| Engine                          | Exposures proposed as excluded | Exposures not shown | Wrongly assumed exposures | Questions per notice | Decided without a question | Right when decided alone |
| ------------------------------- | -----------------------------: | ------------------: | ------------------------: | -------------------: | -------------------------: | -----------------------: |
| Rules, person confirms          |                              0 |                  26 |                        32 |                 1.88 |                      54.9% |                    90.4% |
| Precise reader, person confirms |                              0 |                  28 |                        23 |                  0.7 |                      83.2% |                    94.5% |

F1 by status:

| Engine                          | Reported | Possible | Excluded | No claim | Contradictory |
| ------------------------------- | -------: | -------: | -------: | -------: | ------------: |
| Rules, person confirms          |     84.2 |     75.3 |     74.8 |     29.6 |          54.5 |
| Precise reader, person confirms |     94.4 |     87.5 |     91.1 |     59.1 |          80.0 |

Confusion, Rules, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** | 497 |  14 |   0 |  90 |   2 |  23 |
| **P** |   2 |  38 |   0 |   3 |   0 |   3 |
| **X** |   6 |   0 |  58 |  28 |   1 |   4 |
| **U** |   7 |   0 |   0 |  29 |   0 |   1 |
| **D** |   2 |   0 |   0 |   0 |   3 |   0 |
| **-** |  41 |   3 |   0 |   9 |   0 |     |

Confusion, Precise reader, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** | 584 |   4 |   0 |  12 |   1 |  25 |
| **P** |   1 |  42 |   0 |   0 |   0 |   3 |
| **X** |   1 |   0 |  82 |  10 |   0 |   4 |
| **U** |   0 |   2 |   0 |  34 |   0 |   1 |
| **D** |   1 |   0 |   0 |   0 |   4 |   0 |
| **-** |  24 |   2 |   1 |  22 |   0 |     |

By language, micro-F1:

| Engine                          |                           en |                           fr |                           mix |
| ------------------------------- | ---------------------------: | ---------------------------: | ----------------------------: |
| Rules, person confirms          | 77.2 (69.5–83.9, 90 notices) | 73.6 (67.3–79.9, 98 notices) |  87.9 (73.6–97.9, 12 notices) |
| Precise reader, person confirms | 91.3 (88.2–93.8, 90 notices) | 90.3 (87.4–92.7, 98 notices) | 96.7 (91.7–100.0, 12 notices) |

Compared with version 0.7:

| Version                     | Micro-F1 | 95% interval | Decision F1 | Exposures proposed as excluded | Exposures not shown | Critical recall |
| --------------------------- | -------: | -----------: | ----------: | -----------------------------: | ------------------: | --------------: |
| Version 0.7, rules          |     76.0 |    70.5–81.2 |        81.9 |                              4 |                  34 |            92.5 |
| Version 0.8, rules          |     76.0 |    70.8–81.1 |        82.3 |                              0 |                  26 |            94.7 |
| Version 0.7, precise reader |     91.9 |    90.0–93.6 |        93.8 |                              1 |                  38 |            92.5 |
| Version 0.8, precise reader |     91.1 |    88.9–92.9 |        93.5 |                              0 |                  28 |            94.7 |

Calibration of the precise reader: average gap of 3.9 points between its score and the share of right answers.

| Average score | Answers | Right |
| ------------: | ------: | ----: |
|         42.6% |       8 | 37.5% |
|         59.4% |      18 | 22.2% |
|         75.6% |      16 | 25.0% |
|         84.8% |      22 | 45.5% |
|         93.6% |      39 | 71.8% |
|         96.2% |     723 | 96.3% |

<details><summary>F1 by category</summary>

| Category     | Labels | Rules | Precise reader |
| ------------ | -----: | ----: | -------------: |
| absences     |      3 |  66.7 |          100.0 |
| address      |     59 |  81.4 |           98.3 |
| apikey       |      4 |  50.0 |          100.0 |
| appointments |      4 |  36.4 |           54.5 |
| balance      |      5 |  80.0 |          100.0 |
| bank         |     18 |  70.3 |           86.5 |
| benefits     |      2 | 100.0 |           66.7 |
| bic          |      3 | 100.0 |          100.0 |
| biometric    |      3 | 100.0 |          100.0 |
| birthcert    |      2 | 100.0 |          100.0 |
| birthdate    |     36 |  77.8 |           91.7 |
| birthplace   |      2 | 100.0 |          100.0 |
| calls        |      3 |  80.0 |           80.0 |
| card         |     21 |  65.0 |           95.0 |
| cardpartial  |      2 | 100.0 |          100.0 |
| claim        |      2 | 100.0 |          100.0 |
| contacts     |      2 | 100.0 |           50.0 |
| contract     |      4 |  66.7 |           66.7 |
| creditscore  |      2 | 100.0 |          100.0 |
| customerid   |      5 |  72.7 |           90.9 |
| cv           |      2 | 100.0 |          100.0 |
| cvv          |      4 | 100.0 |          100.0 |
| device       |      3 |  66.7 |           66.7 |
| disability   |      4 |  25.0 |          100.0 |
| email        |     88 |  80.2 |           94.9 |
| emergency    |      3 |  40.0 |           80.0 |
| employeeid   |      7 |  85.7 |          100.0 |
| employer     |      5 |  80.0 |          100.0 |
| evaluation   |      2 |  40.0 |           80.0 |
| expiry       |      5 | 100.0 |          100.0 |
| family       |      6 |  23.5 |           62.5 |
| firstname    |     15 |  80.0 |          100.0 |
| gender       |      2 | 100.0 |          100.0 |
| genetic      |      2 |  50.0 |          100.0 |
| grades       |      5 |  80.0 |          100.0 |
| hash         |      5 |  60.0 |          100.0 |
| health       |     14 |  66.7 |           81.5 |
| history      |      2 |  66.7 |           66.7 |
| iban         |     13 |  76.9 |          100.0 |
| idcard       |      6 |  72.7 |           90.9 |
| identity     |      3 |  44.4 |           50.0 |
| income       |      7 |  62.5 |           87.5 |
| insurance    |      4 | 100.0 |          100.0 |
| intimate     |      3 |  80.0 |           80.0 |
| invoice      |      4 |  75.0 |           50.0 |
| ip           |      6 |  50.0 |          100.0 |
| jobtitle     |      5 |  54.5 |           90.9 |
| judicial     |      3 |  66.7 |          100.0 |
| licence      |      5 |  80.0 |           80.0 |
| loan         |      4 | 100.0 |          100.0 |
| location     |      8 |  70.6 |           70.6 |
| logs         |      3 |  25.0 |           85.7 |
| loyalty      |      3 |   0.0 |           80.0 |
| mac          |      2 |  50.0 |          100.0 |
| messages     |      7 |  76.9 |           76.9 |
| mutual       |      3 |  57.1 |           57.1 |
| name         |    145 |  83.7 |           99.0 |
| nationality  |      4 |  75.0 |          100.0 |
| otp          |      2 | 100.0 |          100.0 |
| passkey      |      2 | 100.0 |            0.0 |
| passport     |      5 | 100.0 |          100.0 |
| password     |     40 |  70.7 |           80.5 |
| payslip      |      4 |  75.0 |          100.0 |
| phone        |     45 |  75.0 |           93.2 |
| photo        |      7 |  70.6 |           87.5 |
| pin          |      3 |  33.3 |          100.0 |
| preferences  |      2 | 100.0 |          100.0 |
| prescription |      3 |  85.7 |           85.7 |
| privatekey   |      2 | 100.0 |          100.0 |
| proof        |      2 |  80.0 |           80.0 |
| purchases    |      6 |  66.7 |           83.3 |
| question     |      2 | 100.0 |          100.0 |
| recordings   |      4 | 100.0 |          100.0 |
| recovery     |      2 |  66.7 |           66.7 |
| refresh      |      2 | 100.0 |          100.0 |
| residence    |      2 | 100.0 |          100.0 |
| savings      |      2 |  50.0 |           50.0 |
| session      |      2 | 100.0 |           50.0 |
| signature    |      4 | 100.0 |          100.0 |
| social       |      2 |  50.0 |           50.0 |
| software     |      2 |  40.0 |           80.0 |
| ssn          |     26 |  84.6 |           96.2 |
| student      |      5 |  80.0 |          100.0 |
| support      |      2 |  40.0 |           40.0 |
| tax          |      5 |  88.9 |           88.9 |
| token        |      5 |  72.7 |           72.7 |
| totp         |      2 | 100.0 |          100.0 |
| transactions |      2 |   0.0 |           50.0 |
| travel       |      5 |  60.0 |           44.4 |
| username     |      7 |  52.6 |           73.7 |
| vehicle      |      6 |  72.7 |           90.9 |
| wallet       |      3 | 100.0 |          100.0 |
| workaddress  |      2 | 100.0 |          100.0 |

</details>

## Details: adversarial-3

120 notices, 314 labels, 192 exposures declared or possible.

| Engine                          |  Micro-F1 | 95% interval | Precision | Recall | Macro-F1, statuses | Macro-F1, categories | Decision F1 | Exposure F1 | Notices fully right |
| ------------------------------- | --------: | -----------: | --------: | -----: | -----------------: | -------------------: | ----------: | ----------: | ------------------: |
| Rules, person confirms          | **66.99** |    59.9–73.8 |      67.8 |   66.2 |               61.3 |                 62.4 |        71.7 |        78.0 |                45.0 |
| Precise reader, person confirms | **76.97** |    71.9–81.3 |      77.8 |   76.1 |               68.1 |                 77.5 |        79.2 |        88.2 |                45.8 |

| Engine                          | Exposures proposed as excluded | Exposures not shown | Wrongly assumed exposures | Questions per notice | Decided without a question | Right when decided alone |
| ------------------------------- | -----------------------------: | ------------------: | ------------------------: | -------------------: | -------------------------: | -----------------------: |
| Rules, person confirms          |                              6 |                  11 |                        15 |                 1.37 |                      46.6% |                    87.4% |
| Precise reader, person confirms |                              1 |                  11 |                        18 |                 0.94 |                      63.2% |                    87.6% |

F1 by status:

| Engine                          | Reported | Possible | Excluded | No claim | Contradictory |
| ------------------------------- | -------: | -------: | -------: | -------: | ------------: |
| Rules, person confirms          |     78.9 |     76.2 |     58.8 |     44.4 |          48.3 |
| Precise reader, person confirms |     87.6 |     69.0 |     63.2 |     63.6 |          57.1 |

Confusion, Rules, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** | 129 |   1 |   4 |  28 |   0 |  11 |
| **P** |   2 |   8 |   2 |   0 |   0 |   0 |
| **X** |  11 |   0 |  40 |  20 |  15 |   3 |
| **U** |   6 |   0 |   0 |  24 |   0 |   3 |
| **D** |   0 |   0 |   0 |   0 |   7 |   0 |
| **-** |   6 |   0 |   1 |   3 |   0 |     |

Confusion, Precise reader, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** | 152 |   3 |   1 |   4 |   2 |  11 |
| **P** |   1 |  10 |   0 |   1 |   0 |   0 |
| **X** |  14 |   4 |  43 |  19 |   6 |   3 |
| **U** |   1 |   0 |   1 |  28 |   0 |   3 |
| **D** |   1 |   0 |   0 |   0 |   6 |   0 |
| **-** |   5 |   0 |   2 |   3 |   0 |     |

By language, micro-F1:

| Engine                          |                           en |                           fr |                          mix |
| ------------------------------- | ---------------------------: | ---------------------------: | ---------------------------: |
| Rules, person confirms          | 55.7 (42.9–69.0, 52 notices) | 72.8 (62.3–81.6, 56 notices) | 85.3 (70.8–96.8, 12 notices) |
| Precise reader, person confirms | 74.5 (64.6–82.4, 52 notices) | 77.4 (68.2–84.1, 56 notices) | 85.3 (76.4–94.7, 12 notices) |

Compared with version 0.7:

| Version                     | Micro-F1 | 95% interval | Decision F1 | Exposures proposed as excluded | Exposures not shown | Critical recall |
| --------------------------- | -------: | -----------: | ----------: | -----------------------------: | ------------------: | --------------: |
| Version 0.7, rules          |     68.3 |    61.8–74.6 |        71.9 |                             12 |                  14 |            82.9 |
| Version 0.8, rules          |     67.0 |    59.9–73.8 |        71.7 |                              6 |                  11 |            88.6 |
| Version 0.7, precise reader |     81.7 |    76.4–85.8 |        82.0 |                              4 |                  15 |            85.7 |
| Version 0.8, precise reader |     77.0 |    71.9–81.3 |        79.2 |                              1 |                  11 |            91.4 |

Calibration of the precise reader: average gap of 12.6 points between its score and the share of right answers.

| Average score | Answers | Right |
| ------------: | ------: | ----: |
|         41.1% |      15 | 13.3% |
|         60.4% |      12 | 41.7% |
|         75.3% |      15 | 46.7% |
|         86.4% |      14 | 50.0% |
|         93.5% |      36 | 72.2% |
|         96.4% |     215 | 89.3% |

<details><summary>F1 by category</summary>

| Category     | Labels | Rules | Precise reader |
| ------------ | -----: | ----: | -------------: |
| absences     |      2 |  50.0 |          100.0 |
| address      |     14 |  64.3 |           64.3 |
| apikey       |      1 | 100.0 |          100.0 |
| appointments |      2 | 100.0 |          100.0 |
| balance      |      1 |   0.0 |          100.0 |
| bank         |      8 |  50.0 |           50.0 |
| benefits     |      2 |  66.7 |           66.7 |
| bic          |      1 | 100.0 |          100.0 |
| biometric    |      3 |  66.7 |           66.7 |
| birthcert    |      2 |  50.0 |          100.0 |
| birthdate    |      9 |  70.6 |           82.3 |
| birthplace   |      1 |   0.0 |          100.0 |
| calls        |      1 | 100.0 |          100.0 |
| card         |     14 |  57.1 |           71.4 |
| cardpartial  |      1 | 100.0 |          100.0 |
| claim        |      2 | 100.0 |          100.0 |
| contacts     |      2 |  50.0 |           50.0 |
| contract     |      2 |  40.0 |           40.0 |
| creditscore  |      1 |   0.0 |          100.0 |
| customerid   |      1 |  50.0 |           50.0 |
| cv           |      1 |   0.0 |            0.0 |
| cvv          |      4 |  75.0 |          100.0 |
| device       |      1 |   0.0 |          100.0 |
| disability   |      2 | 100.0 |          100.0 |
| email        |     31 |  82.5 |           82.5 |
| emergency    |      1 | 100.0 |          100.0 |
| employeeid   |      3 | 100.0 |          100.0 |
| employer     |      1 |   0.0 |            0.0 |
| evaluation   |      2 |   0.0 |           50.0 |
| expiry       |      3 |  66.7 |           33.3 |
| family       |      3 | 100.0 |          100.0 |
| firstname    |      2 | 100.0 |          100.0 |
| gender       |      1 | 100.0 |          100.0 |
| genetic      |      2 |  50.0 |           50.0 |
| grades       |      2 |  66.7 |           66.7 |
| hash         |      2 | 100.0 |          100.0 |
| health       |      8 |  66.7 |           66.7 |
| history      |      1 |   0.0 |            0.0 |
| iban         |      8 |  87.5 |           75.0 |
| idcard       |      4 |  50.0 |           75.0 |
| identity     |      1 | 100.0 |          100.0 |
| income       |      2 |  40.0 |           80.0 |
| insurance    |      3 |  66.7 |          100.0 |
| intimate     |      1 | 100.0 |            0.0 |
| invoice      |      1 | 100.0 |          100.0 |
| ip           |      2 |  50.0 |           50.0 |
| jobtitle     |      1 | 100.0 |          100.0 |
| judicial     |      2 |  50.0 |           50.0 |
| licence      |      3 |  33.3 |           66.7 |
| loan         |      2 |  50.0 |           50.0 |
| location     |      3 |   0.0 |           33.3 |
| logs         |      1 |   0.0 |          100.0 |
| loyalty      |      3 |  66.7 |          100.0 |
| mac          |      1 |   0.0 |          100.0 |
| messages     |      4 |  50.0 |           50.0 |
| mutual       |      1 | 100.0 |          100.0 |
| name         |     18 |  76.5 |           88.2 |
| nationality  |      2 | 100.0 |          100.0 |
| otp          |      2 |   0.0 |           66.7 |
| passkey      |      1 | 100.0 |          100.0 |
| passport     |      6 |  83.3 |           66.7 |
| password     |     18 |  66.7 |           66.7 |
| payslip      |      6 |  50.0 |           83.3 |
| phone        |     19 |  70.3 |           81.1 |
| photo        |      3 | 100.0 |          100.0 |
| pin          |      1 | 100.0 |          100.0 |
| preferences  |      2 | 100.0 |          100.0 |
| prescription |      2 |  50.0 |          100.0 |
| privatekey   |      1 |   0.0 |            0.0 |
| proof        |      2 |  50.0 |          100.0 |
| purchases    |      4 |  75.0 |          100.0 |
| question     |      1 | 100.0 |          100.0 |
| recordings   |      2 | 100.0 |          100.0 |
| recovery     |      2 |  66.7 |           66.7 |
| refresh      |      1 | 100.0 |          100.0 |
| residence    |      1 | 100.0 |          100.0 |
| savings      |      2 |   0.0 |            0.0 |
| session      |      1 |   0.0 |            0.0 |
| signature    |      1 |   0.0 |          100.0 |
| social       |      2 |  50.0 |          100.0 |
| software     |      1 |   0.0 |          100.0 |
| ssn          |     11 |  45.5 |           63.6 |
| student      |      2 | 100.0 |          100.0 |
| support      |      1 |   0.0 |            0.0 |
| tax          |      2 | 100.0 |          100.0 |
| token        |      1 | 100.0 |          100.0 |
| totp         |      2 | 100.0 |          100.0 |
| transactions |      1 | 100.0 |          100.0 |
| travel       |      2 |  50.0 |          100.0 |
| username     |      4 | 100.0 |          100.0 |
| vehicle      |      2 | 100.0 |          100.0 |
| wallet       |      1 |   0.0 |            0.0 |
| workaddress  |      1 | 100.0 |          100.0 |

</details>
