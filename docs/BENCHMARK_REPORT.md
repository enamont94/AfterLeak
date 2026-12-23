# Benchmark of version 0.8.1

23 December 2026. Engine frozen at commit `76b61d3`. Three corpora were prepared by separate AI agents, sealed, then opened once. Rules set beforehand: [protocol](../evaluation/PROTOCOL-7.md). Fingerprints: [SEALED](../evaluation/SEALED). Nothing was tuned afterwards. The [report of 0.8.0](history/BENCHMARK_0.8.md) stays available.

## Verdict

**Slightly better on real letters, unchanged elsewhere. Every accuracy goal is missed: the version stays a beta.**

With the precise reader, on unseen texts:

| Texts                                | Exposures never shown | Proposed as excluded by mistake | Critical exposures missed | Micro-F1, 0.8.0 → 0.8.1 | Difference, 95% interval |
| ------------------------------------ | --------------------: | ------------------------------: | ------------------------: | ----------------------: | -----------------------: |
| 61 real American letters             |    23 → **20** of 361 |                           0 → 0 |          6 → **5** of 131 |         66.4 → **67.1** |             +0.2 to +1.5 |
| 8 real French-language announcements |         11 → 11 of 53 |                           0 → 0 |               4 → 4 of 10 |         41.1 → **42.2** |                0 to +2.5 |
| 120 fictional notices                |        32 → 32 of 394 |                           0 → 0 |               3 → 3 of 51 |         83.0 → **83.2** |                0 to +0.8 |
| **Together**                         |    66 → **63** of 808 |                           **0** |        13 → **12** of 192 |                         |                          |

Without the precise reader, the fictional notices lose half a point (67.9 → 67.3) and the rest does not move or gains less than half a point.

| Gate                                      | Result                                | Reached?            |
| ----------------------------------------- | ------------------------------------- | ------------------- |
| 99% of critical exposures shown           | 96.2% on real letters, 93.8% overall  | **No**              |
| Macro-F1 of 95% on real texts             | 45.2% by category, 69.3% by status    | **No**              |
| No critical exposure proposed as excluded | 0 of 192, with and without the reader | Yes, on these texts |
| A quote for every conclusion              | 920 of 920, found again in the text   | Yes                 |
| No significant regression                 | None with the reader                  | Yes                 |

"0 of 808" does not mean never. With that many cases, the true rate could still reach about 1 in 270.

## What we learned

1. **New word lists hardly help on new texts.** On the texts used to write them, hidden exposures fell from 56 to 26. On sealed texts, from 66 to 63. Scores on opened texts flatter the engine.
2. **Real letters are read less well than we published.** 67% on 61 new letters, against 77% on the 35 older ones. The new test covers 93 types of data instead of 46 and draws letters at random: it is the fairer one.
3. **The score mixes two very different things.** On real letters, most mismatches concern data named only in advice pages, which changes nothing in the plan. If we only ask "was this data exposed or not?", the score is 88.7%.
4. **"Reported" is said too often.** On real letters, 53 of 311 items worded "may have been" were read as "was". The advice is almost the same, but the certainty is wrong.
5. **Confidence is overstated on real letters.** Answers given without a question were right 61% of the time, and the model's own score runs 19 points too high.
6. **French announcements remain weak.** One exposure in five is never shown.

## Cost for the person

| Texts                | Questions per notice | Useless questions |
| -------------------- | -------------------: | ----------------: |
| Real letters         |                  1.1 |          30 of 66 |
| French announcements |                  3.5 |          14 of 28 |
| Fictional notices    |                  1.2 |         36 of 145 |

"Useless" means that the text does not mention the data, or claims nothing about it.

## Can the labels be trusted?

Two AI annotators labelled the real texts without seeing each other's work.

| Texts           | Same category and status | Cohen's kappa | On claims only |
| --------------- | -----------------------: | ------------: | -------------: |
| 61 letters      |                    95.0% |          0.92 |          96.9% |
| 8 announcements |                    89.1% |          0.84 |          93.1% |

Against the second annotator, 0.8.1 scores 66.9% and 40.0%: same picture. **This is not a human validation.** Two AI agents can share a mistake. The [protocol for people](BENCHMARK_PROTOCOL.md#human-double-annotation-ready-not-done) is ready. The fictional notices were labelled once, by the agent that wrote them.

One annotator of the letters re-read the passages about the incident, not every page a second time. Another listed the names of neighbouring files, without opening them.

## By language

Fictional notices, 0.8.1 with the reader: French 84.6% (66), English 80.7% (48), mixed 87.0% (6). Real texts: English 67.1%, French 42.2%. Announcements and letters differ too much to compare the last two.

## Speed

Finding the role of each sentence takes about 4 ms for a long letter on the test machine. The model did not change.

## Scams

Not measured again: 91 of 100 fictional scams warned, 4 of 100 genuine messages warned. [Details](history/BENCHMARK_0.7.md#scams).

## How to read it

- **Micro-F1:** category and status must both be right. **Macro-F1** gives each category or status the same weight. **Decision F1** treats "unknown" and "not mentioned" alike. **Exposure F1** only asks whether an item is reported or possible.
- **Intervals** are 95%, by drawing whole notices again.
- Letters in the matrices: C reported, P possible, X excluded, U no claim, D contradictory, - not mentioned.
- "Critical" covers passwords, sign-in secrets, bank and card data, identity documents, social security numbers, health and biometric data.

Labels and links of the real texts: [letters](../evaluation/real-5.tsv), [announcements](../evaluation/real-fr-2.tsv). Reproduce with `research/dump.mjs`, `predict.mjs`, `evaluate.mjs`, `agreement.mjs` and `report.mjs`.

## Details: real-5

61 notices, 807 labels, 361 exposures declared or possible.

| Engine                          |  Micro-F1 | 95% interval | Precision | Recall | Macro-F1, statuses | Macro-F1, categories | Decision F1 | Exposure F1 | Notices fully right |
| ------------------------------- | --------: | -----------: | --------: | -----: | -----------------: | -------------------: | ----------: | ----------: | ------------------: |
| Rules, person confirms          | **58.52** |    53.1–63.4 |      52.1 |   66.8 |               44.4 |                 40.4 |        55.4 |        82.5 |                 0.0 |
| Precise reader, person confirms | **67.14** |    61.6–71.5 |      59.8 |   76.6 |               69.3 |                 45.2 |        73.6 |        88.7 |                 0.0 |

| Engine                          | Exposures proposed as excluded | Exposures not shown | Wrongly assumed exposures | Questions per notice | Decided without a question | Right when decided alone |
| ------------------------------- | -----------------------------: | ------------------: | ------------------------: | -------------------: | -------------------------: | -----------------------: |
| Rules, person confirms          |                              0 |                  20 |                        46 |                 2.33 |                      86.3% |                    57.8% |
| Precise reader, person confirms |                              0 |                  20 |                        34 |                 1.08 |                      93.6% |                    61.0% |

F1 by status:

| Engine                          | Reported | Possible | Excluded | No claim | Contradictory |
| ------------------------------- | -------: | -------: | -------: | -------: | ------------: |
| Rules, person confirms          |     35.3 |     64.7 |     61.1 |     60.8 |           0.0 |
| Precise reader, person confirms |     48.4 |     79.3 |     87.0 |     62.4 |             — |

Confusion, Rules, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** |  39 |   4 |   0 |   4 |   0 |   3 |
| **P** |  91 | 164 |   0 |  33 |   6 |  17 |
| **X** |   0 |   0 |  11 |  12 |   1 |   1 |
| **U** |   9 |   6 |   0 | 325 |   0 |  81 |
| **D** |   0 |   0 |   0 |   0 |   0 |   0 |
| **-** |  32 |  22 |   0 | 274 |   2 |     |

Confusion, Precise reader, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** |  38 |   6 |   0 |   3 |   0 |   3 |
| **P** |  53 | 230 |   0 |  11 |   0 |  17 |
| **X** |   0 |   1 |  20 |   3 |   0 |   1 |
| **U** |   2 |   8 |   0 | 330 |   0 |  81 |
| **D** |   0 |   0 |   0 |   0 |   0 |   0 |
| **-** |  14 |  24 |   1 | 290 |   0 |     |

Compared with version 0.8:

| Version                       | Micro-F1 | 95% interval | Decision F1 | Exposures proposed as excluded | Exposures not shown | Critical recall |
| ----------------------------- | -------: | -----------: | ----------: | -----------------------------: | ------------------: | --------------: |
| Version 0.8.0, rules          |     58.1 |    52.8–63.0 |        55.0 |                              0 |                  23 |            95.4 |
| Version 0.8.1, rules          |     58.5 |    53.1–63.4 |        55.4 |                              0 |                  20 |            96.2 |
| Version 0.8.0, precise reader |     66.4 |    61.0–70.7 |        72.6 |                              0 |                  23 |            95.4 |
| Version 0.8.1, precise reader |     67.1 |    61.6–71.5 |        73.6 |                              0 |                  20 |            96.2 |

Calibration of the precise reader: average gap of 19.4 points between its score and the share of right answers.

| Average score | Answers | Right |
| ------------: | ------: | ----: |
|         43.9% |      16 | 18.8% |
|         59.6% |      35 | 31.4% |
|         75.3% |      34 | 32.4% |
|         85.3% |      40 | 55.0% |
|         93.5% |     101 | 63.4% |
|         96.0% |     202 | 90.1% |

<details><summary>F1 by category</summary>

| Category     | Labels | Rules | Precise reader |
| ------------ | -----: | ----: | -------------: |
| address      |     52 |  63.6 |           83.6 |
| appointments |      0 |   0.0 |            0.0 |
| balance      |      1 | 100.0 |          100.0 |
| bank         |     51 |  55.9 |           71.0 |
| benefits     |      0 |   0.0 |            0.0 |
| bic          |      0 |   0.0 |            0.0 |
| biometric    |      1 |   0.0 |          100.0 |
| birthcert    |      1 | 100.0 |          100.0 |
| birthdate    |     55 |  84.4 |           88.1 |
| card         |     31 |  60.9 |           78.3 |
| cardpartial  |      0 |   0.0 |            0.0 |
| claim        |      1 |   0.0 |            0.0 |
| contacts     |      0 |   0.0 |            0.0 |
| contract     |      0 |   0.0 |            0.0 |
| creditscore  |     58 |  97.3 |           97.3 |
| customerid   |      2 |  18.2 |           18.2 |
| cvv          |      1 | 100.0 |          100.0 |
| email        |     38 |  48.4 |           67.4 |
| emergency    |      1 |   0.0 |            0.0 |
| employeeid   |      1 | 100.0 |          100.0 |
| employer     |      2 |  10.5 |           10.5 |
| evaluation   |      3 |   0.0 |            0.0 |
| expiry       |      1 | 100.0 |          100.0 |
| family       |      5 |  52.6 |           52.6 |
| firstname    |      9 |  47.1 |           47.1 |
| gender       |      1 | 100.0 |          100.0 |
| health       |     28 |  37.9 |           55.2 |
| idcard       |     34 |  78.8 |           78.8 |
| identity     |     16 |  25.8 |           29.0 |
| income       |      0 |   0.0 |            0.0 |
| insurance    |     25 |  25.6 |           56.4 |
| invoice      |      0 |   0.0 |            0.0 |
| ip           |      0 |   0.0 |            0.0 |
| jobtitle     |      0 |   0.0 |            0.0 |
| judicial     |     35 |   0.0 |            0.0 |
| licence      |     33 |  76.9 |           89.2 |
| loan         |      2 |   0.0 |            0.0 |
| location     |      0 |   0.0 |            0.0 |
| messages     |      1 |   0.0 |            0.0 |
| name         |     60 |  71.7 |           83.3 |
| passport     |     13 |  69.2 |           76.9 |
| password     |     25 |  80.8 |           92.3 |
| payslip      |      1 | 100.0 |          100.0 |
| phone        |     61 |  75.9 |           84.5 |
| photo        |      1 |   0.0 |            0.0 |
| pin          |     27 | 100.0 |          100.0 |
| preferences  |      1 |   0.0 |            0.0 |
| prescription |      2 |   0.0 |           50.0 |
| proof        |     29 |  86.3 |           86.3 |
| purchases    |      1 |   4.1 |            4.1 |
| savings      |      0 |   0.0 |            0.0 |
| session      |      0 |   0.0 |            0.0 |
| signature    |      1 | 100.0 |          100.0 |
| software     |      0 |   0.0 |            0.0 |
| ssn          |     59 |  79.7 |           91.5 |
| support      |      1 | 100.0 |            0.0 |
| tax          |     10 |  40.0 |           70.0 |
| token        |      0 |   0.0 |            0.0 |
| transactions |     21 |  61.5 |           61.5 |
| username     |      5 |  72.7 |           90.9 |

</details>

## Details: real-fr-2

8 notices, 90 labels, 53 exposures declared or possible.

| Engine                          |  Micro-F1 | 95% interval | Precision | Recall | Macro-F1, statuses | Macro-F1, categories | Decision F1 | Exposure F1 | Notices fully right |
| ------------------------------- | --------: | -----------: | --------: | -----: | -----------------: | -------------------: | ----------: | ----------: | ------------------: |
| Rules, person confirms          | **27.78** |    15.8–35.9 |      27.8 |   27.8 |               25.5 |                 20.3 |        27.3 |        61.8 |                 0.0 |
| Precise reader, person confirms | **42.22** |    25.4–55.9 |      42.2 |   42.2 |               41.1 |                 37.0 |        35.4 |        70.4 |                 0.0 |

| Engine                          | Exposures proposed as excluded | Exposures not shown | Wrongly assumed exposures | Questions per notice | Decided without a question | Right when decided alone |
| ------------------------------- | -----------------------------: | ------------------: | ------------------------: | -------------------: | -------------------------: | -----------------------: |
| Rules, person confirms          |                              0 |                  11 |                        21 |                 4.25 |                      62.2% |                    26.8% |
| Precise reader, person confirms |                              0 |                  11 |                        10 |                  3.5 |                      68.9% |                    48.4% |

F1 by status:

| Engine                          | Reported | Possible | Excluded | No claim | Contradictory |
| ------------------------------- | -------: | -------: | -------: | -------: | ------------: |
| Rules, person confirms          |     20.3 |     33.3 |     44.4 |     29.2 |           0.0 |
| Precise reader, person confirms |     38.5 |     32.1 |     40.0 |     53.7 |             — |

Confusion, Rules, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** |   6 |   5 |   0 |   1 |   1 |   2 |
| **P** |  15 |  10 |   0 |   3 |   1 |   9 |
| **X** |   0 |   0 |   2 |   1 |   0 |   1 |
| **U** |  10 |   2 |   3 |   7 |   2 |   9 |
| **D** |   0 |   0 |   0 |   0 |   0 |   0 |
| **-** |  13 |   5 |   0 |   3 |   0 |     |

Confusion, Precise reader, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** |  10 |   1 |   0 |   2 |   0 |   2 |
| **P** |  18 |   9 |   0 |   2 |   0 |   9 |
| **X** |   0 |   0 |   1 |   2 |   0 |   1 |
| **U** |   3 |   3 |   0 |  18 |   0 |   9 |
| **D** |   0 |   0 |   0 |   0 |   0 |   0 |
| **-** |   6 |   5 |   0 |  10 |   0 |     |

Compared with version 0.8:

| Version                       | Micro-F1 | 95% interval | Decision F1 | Exposures proposed as excluded | Exposures not shown | Critical recall |
| ----------------------------- | -------: | -----------: | ----------: | -----------------------------: | ------------------: | --------------: |
| Version 0.8.0, rules          |     27.8 |    15.8–35.9 |        27.5 |                              0 |                  11 |            60.0 |
| Version 0.8.1, rules          |     27.8 |    15.8–35.9 |        27.3 |                              0 |                  11 |            60.0 |
| Version 0.8.0, precise reader |     41.1 |    25.0–55.1 |        33.9 |                              0 |                  11 |            60.0 |
| Version 0.8.1, precise reader |     42.2 |    25.4–55.9 |        35.4 |                              0 |                  11 |            60.0 |

Calibration of the precise reader: average gap of 35.1 points between its score and the share of right answers.

| Average score | Answers | Right |
| ------------: | ------: | ----: |
|         43.1% |       8 | 25.0% |
|         58.9% |      22 | 22.7% |
|         76.0% |      10 | 50.0% |
|         84.9% |      17 | 23.5% |
|         93.0% |      12 | 66.7% |
|         96.3% |      19 | 68.4% |

<details><summary>F1 by category</summary>

| Category     | Labels | Rules | Precise reader |
| ------------ | -----: | ----: | -------------: |
| absences     |      1 | 100.0 |          100.0 |
| address      |      7 |  61.5 |           30.8 |
| appointments |      1 |   0.0 |          100.0 |
| bank         |      2 |  33.3 |           33.3 |
| benefits     |      2 | 100.0 |          100.0 |
| birthdate    |      3 |  33.3 |           66.7 |
| card         |      3 |  66.7 |           66.7 |
| claim        |      1 |   0.0 |            0.0 |
| contract     |      1 | 100.0 |            0.0 |
| creditscore  |      4 |  40.0 |           40.0 |
| customerid   |      1 |   0.0 |            0.0 |
| cv           |      1 |   0.0 |            0.0 |
| email        |      7 |  42.9 |           57.1 |
| employeeid   |      1 |   0.0 |          100.0 |
| evaluation   |      2 |   0.0 |            0.0 |
| family       |      2 |   0.0 |           66.7 |
| firstname    |      4 |  25.0 |           25.0 |
| gender       |      1 |   0.0 |          100.0 |
| health       |      5 |   0.0 |           33.3 |
| iban         |      2 | 100.0 |            0.0 |
| idcard       |      1 |   0.0 |            0.0 |
| identity     |      1 |   0.0 |           28.6 |
| income       |      1 |  66.7 |           66.7 |
| insurance    |      2 |   0.0 |            0.0 |
| invoice      |      1 |   0.0 |          100.0 |
| jobtitle     |      1 |   0.0 |           33.3 |
| judicial     |      1 |   0.0 |            0.0 |
| licence      |      1 |   0.0 |          100.0 |
| loan         |      0 |   0.0 |            0.0 |
| name         |      6 |  33.3 |           33.3 |
| otp          |      2 |   0.0 |            0.0 |
| passport     |      1 |   0.0 |          100.0 |
| password     |      3 |  66.7 |          100.0 |
| payslip      |      1 |   0.0 |            0.0 |
| phone        |      5 |   0.0 |           44.4 |
| pin          |      2 |   0.0 |            0.0 |
| proof        |      1 |   0.0 |            0.0 |
| purchases    |      1 |   0.0 |            0.0 |
| ssn          |      4 |  25.0 |           50.0 |
| student      |      1 |   0.0 |            0.0 |
| support      |      0 |   0.0 |            0.0 |
| transactions |      2 |   0.0 |           50.0 |
| vehicle      |      0 |   0.0 |            0.0 |
| workaddress  |      1 |   0.0 |            0.0 |

</details>

## Details: final-9

120 notices, 545 labels, 394 exposures declared or possible.

| Engine                          |  Micro-F1 | 95% interval | Precision | Recall | Macro-F1, statuses | Macro-F1, categories | Decision F1 | Exposure F1 | Notices fully right |
| ------------------------------- | --------: | -----------: | --------: | -----: | -----------------: | -------------------: | ----------: | ----------: | ------------------: |
| Rules, person confirms          | **67.33** |    61.4–72.4 |      66.6 |   68.1 |               58.6 |                 59.9 |        73.2 |        80.8 |                28.3 |
| Precise reader, person confirms | **83.15** |    79.6–86.0 |      83.0 |   83.3 |               75.5 |                 74.1 |        86.9 |        90.6 |                40.0 |

| Engine                          | Exposures proposed as excluded | Exposures not shown | Wrongly assumed exposures | Questions per notice | Decided without a question | Right when decided alone |
| ------------------------------- | -----------------------------: | ------------------: | ------------------------: | -------------------: | -------------------------: | -----------------------: |
| Rules, person confirms          |                              0 |                  29 |                        36 |                 2.48 |                      46.7% |                    79.2% |
| Precise reader, person confirms |                              0 |                  32 |                        25 |                 1.21 |                      73.5% |                    91.3% |

F1 by status:

| Engine                          | Reported | Possible | Excluded | No claim | Contradictory |
| ------------------------------- | -------: | -------: | -------: | -------: | ------------: |
| Rules, person confirms          |     78.3 |     56.4 |     61.5 |     30.5 |          66.7 |
| Precise reader, person confirms |     89.9 |     84.4 |     77.3 |     50.9 |          75.0 |

Confusion, Rules, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** | 268 |  17 |   0 |  49 |   0 |  27 |
| **P** |   2 |  22 |   0 |   4 |   0 |   2 |
| **X** |  16 |   5 |  55 |  30 |   2 |   9 |
| **U** |   3 |   1 |   5 |  23 |   0 |   2 |
| **D** |   0 |   0 |   0 |   0 |   3 |   0 |
| **-** |  35 |   3 |   2 |  11 |   1 |     |

Confusion, Precise reader, person confirms (rows: label; columns: answer):

|       |   C |   P |   X |   U |   D |   - |
| ----- | --: | --: | --: | --: | --: | --: |
| **C** | 320 |   5 |   0 |   7 |   0 |  29 |
| **P** |   0 |  27 |   0 |   0 |   0 |   3 |
| **X** |   9 |   0 |  75 |  22 |   2 |   9 |
| **U** |   1 |   1 |   0 |  29 |   0 |   3 |
| **D** |   0 |   0 |   0 |   0 |   3 |   0 |
| **-** |  21 |   1 |   2 |  22 |   0 |     |

By language, micro-F1:

| Engine                          |                           en |                           fr |                          mix |
| ------------------------------- | ---------------------------: | ---------------------------: | ---------------------------: |
| Rules, person confirms          | 60.4 (49.5–70.3, 48 notices) | 71.7 (64.8–78.1, 66 notices) |  76.6 (59.6–95.5, 6 notices) |
| Precise reader, person confirms | 80.7 (75.2–86.0, 48 notices) | 84.6 (80.2–88.9, 66 notices) | 87.0 (72.0–100.0, 6 notices) |

Compared with version 0.8:

| Version                       | Micro-F1 | 95% interval | Decision F1 | Exposures proposed as excluded | Exposures not shown | Critical recall |
| ----------------------------- | -------: | -----------: | ----------: | -----------------------------: | ------------------: | --------------: |
| Version 0.8.0, rules          |     67.9 |    61.9–73.0 |        73.6 |                              0 |                  29 |            94.1 |
| Version 0.8.1, rules          |     67.3 |    61.4–72.4 |        73.2 |                              0 |                  29 |            94.1 |
| Version 0.8.0, precise reader |     83.0 |    79.5–85.7 |        86.7 |                              0 |                  32 |            94.1 |
| Version 0.8.1, precise reader |     83.2 |    79.6–86.0 |        86.9 |                              0 |                  32 |            94.1 |

Calibration of the precise reader: average gap of 8.7 points between its score and the share of right answers.

| Average score | Answers | Right |
| ------------: | ------: | ----: |
|         43.8% |      15 | 33.3% |
|         60.1% |      19 | 26.3% |
|         75.7% |      19 | 31.6% |
|         85.2% |      30 | 56.7% |
|         93.1% |      56 | 76.8% |
|         96.2% |     407 | 92.9% |

<details><summary>F1 by category</summary>

| Category     | Labels | Rules | Precise reader |
| ------------ | -----: | ----: | -------------: |
| absences     |      2 |   0.0 |           66.7 |
| address      |     28 |  65.5 |           86.2 |
| apikey       |      2 | 100.0 |          100.0 |
| appointments |      2 |  66.7 |           66.7 |
| balance      |      3 |  57.1 |           85.7 |
| bank         |     15 |  55.2 |           75.9 |
| benefits     |      2 |  50.0 |           66.7 |
| bic          |      1 |   0.0 |          100.0 |
| biometric    |      2 |  50.0 |           50.0 |
| birthcert    |      1 |   0.0 |            0.0 |
| birthdate    |     19 |  63.2 |           84.2 |
| birthplace   |      1 |   0.0 |          100.0 |
| calls        |      2 |   0.0 |            0.0 |
| card         |     16 |  80.0 |           80.0 |
| cardpartial  |      2 | 100.0 |          100.0 |
| claim        |      2 |  50.0 |          100.0 |
| contacts     |      1 | 100.0 |          100.0 |
| contract     |      3 |  37.5 |           26.7 |
| creditscore  |      1 |   0.0 |          100.0 |
| customerid   |      3 |  57.1 |           57.1 |
| cv           |      2 | 100.0 |          100.0 |
| cvv          |      4 |  75.0 |          100.0 |
| device       |      2 |  50.0 |          100.0 |
| disability   |      2 |   0.0 |           66.7 |
| email        |     62 |  75.2 |           92.8 |
| emergency    |      2 |  66.7 |           66.7 |
| employeeid   |      3 | 100.0 |          100.0 |
| employer     |      3 |  80.0 |           80.0 |
| evaluation   |      3 |  28.6 |           57.1 |
| expiry       |      4 | 100.0 |          100.0 |
| family       |      4 |  22.2 |           28.6 |
| firstname    |     18 |  94.4 |          100.0 |
| gender       |      2 |  66.7 |           66.7 |
| genetic      |      1 | 100.0 |          100.0 |
| grades       |      3 |  66.7 |           66.7 |
| hash         |      3 |  66.7 |          100.0 |
| health       |     17 |  50.0 |           62.5 |
| history      |      2 | 100.0 |          100.0 |
| iban         |     10 |  80.0 |          100.0 |
| idcard       |      3 |  66.7 |           66.7 |
| identity     |      1 |  40.0 |           40.0 |
| income       |      4 |  44.4 |           66.7 |
| insurance    |      2 | 100.0 |          100.0 |
| intimate     |      2 | 100.0 |          100.0 |
| invoice      |      2 |  50.0 |          100.0 |
| ip           |      3 |  66.7 |          100.0 |
| jobtitle     |      2 |  66.7 |           66.7 |
| judicial     |      4 |  50.0 |           50.0 |
| licence      |      4 |  50.0 |           75.0 |
| loan         |      1 |   0.0 |            0.0 |
| location     |      4 |  20.0 |           80.0 |
| logs         |      1 | 100.0 |          100.0 |
| loyalty      |      2 |  66.7 |           66.7 |
| mac          |      1 | 100.0 |          100.0 |
| messages     |      5 |  40.0 |           40.0 |
| mutual       |      2 |  40.0 |           40.0 |
| name         |     89 |  83.2 |           97.8 |
| nationality  |      3 | 100.0 |          100.0 |
| otp          |      3 |  50.0 |           50.0 |
| passkey      |      1 | 100.0 |          100.0 |
| passport     |      4 |  25.0 |           75.0 |
| password     |     31 |  71.0 |           87.1 |
| payslip      |      5 |   0.0 |           28.6 |
| phone        |     31 |  59.4 |           78.1 |
| photo        |      7 |  71.4 |           57.1 |
| pin          |      3 |  85.7 |          100.0 |
| preferences  |      2 |   0.0 |           66.7 |
| prescription |      2 |   0.0 |            0.0 |
| privatekey   |      1 | 100.0 |          100.0 |
| proof        |      2 |  50.0 |          100.0 |
| purchases    |      3 |  85.7 |           85.7 |
| question     |      1 | 100.0 |          100.0 |
| recordings   |      2 |  50.0 |           50.0 |
| recovery     |      2 |  50.0 |          100.0 |
| refresh      |      1 | 100.0 |          100.0 |
| residence    |      2 | 100.0 |          100.0 |
| savings      |      2 |  66.7 |           66.7 |
| session      |      1 |   0.0 |           66.7 |
| signature    |      2 | 100.0 |          100.0 |
| social       |      1 | 100.0 |            0.0 |
| software     |      1 |  66.7 |           66.7 |
| ssn          |     15 |  60.0 |           86.7 |
| student      |      2 | 100.0 |          100.0 |
| support      |      2 |   0.0 |            0.0 |
| tax          |      3 |  80.0 |           80.0 |
| token        |      2 | 100.0 |           50.0 |
| totp         |      2 |  50.0 |          100.0 |
| transactions |      2 |   0.0 |            0.0 |
| travel       |      2 |  80.0 |          100.0 |
| username     |      8 |  40.0 |           84.2 |
| vehicle      |      4 |  85.7 |           85.7 |
| wallet       |      2 | 100.0 |          100.0 |
| workaddress  |      1 |   0.0 |            0.0 |

</details>
