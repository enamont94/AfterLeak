# Benchmark of 0.9, in detail

Reading of 178 sealed notices by 0.8.3 (`6ddb1d8`) and by the engine frozen for 0.9 (`ac7ef59`), under [PROTOCOL-9](../../evaluation/PROTOCOL-9.md). Labels made by AI agents. [Summary](../BENCHMARK_RESULTS.md).

"Default" needs no download. "Reader" uses the optional 40 MB file.

## By corpus and language

| Texts | Mode | Version | Notices | Micro-F1 (95%) | Precision | Recall | Macro-F1 category / status | Not shown | Critical missed | Read as a denial | Questions per notice |
| --- | --- | --- | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| All | default | 0.8.3 | 178 | 64.57 (60–69.4) | 62.86 | 66.38 | 58.07 / 55.21 | 44 of 508 | 7 of 76 | 2 | 2.34 |
| All | default | 0.9 | 178 | 74.17 (70.8–77.9) | 72.2 | 76.25 | 69.56 / 70.41 | 44 of 508 | 6 of 76 | 0 | 1.35 |
| All | reader | 0.8.3 | 178 | 78.76 (75.1–81.8) | 76.98 | 80.63 | 73.9 / 77.35 | 46 of 508 | 10 of 76 | 1 | 0.86 |
| All | reader | 0.9 | 178 | 78.82 (75.6–82) | 76.64 | 81.12 | 74.21 / 79.15 | 44 of 508 | 6 of 76 | 1 | 1.25 |
| Fictional, French | default | 0.8.3 | 80 | 68.11 (59.9–75.2) | 68.56 | 67.66 | 66.36 / 57.95 | 16 of 203 | 3 of 26 | 1 | 2.06 |
| Fictional, French | default | 0.9 | 80 | 77.36 (70.6–82.2) | 77.48 | 77.23 | 73.54 / 68.13 | 16 of 203 | 2 of 26 | 0 | 1.11 |
| Fictional, French | reader | 0.8.3 | 80 | 81.06 (74.4–85.9) | 81.61 | 80.53 | 78.13 / 74.53 | 16 of 203 | 3 of 26 | 1 | 0.69 |
| Fictional, French | reader | 0.9 | 80 | 80.99 (74.4–85) | 81.13 | 80.86 | 76.68 / 74.94 | 16 of 203 | 2 of 26 | 1 | 1.03 |
| Fictional, English | default | 0.8.3 | 80 | 64.44 (55.3–72.8) | 64.98 | 63.91 | 50.07 / 51.5 | 23 of 210 | 3 of 27 | 1 | 2.46 |
| Fictional, English | default | 0.9 | 80 | 78.06 (71.9–83.6) | 78.98 | 77.15 | 64.5 / 68.86 | 23 of 210 | 2 of 27 | 0 | 1.3 |
| Fictional, English | reader | 0.8.3 | 80 | 84.51 (80.1–89.2) | 85.96 | 83.11 | 70.7 / 83.69 | 25 of 210 | 4 of 27 | 0 | 0.74 |
| Fictional, English | reader | 0.9 | 80 | 84.62 (79.7–89.2) | 85.47 | 83.77 | 72.56 / 84.47 | 23 of 210 | 2 of 27 | 0 | 1.16 |
| Real letters, California | default | 0.8.3 | 18 | 60.37 (52.7–67.1) | 54.24 | 68.06 | 49.31 / 50.01 | 5 of 95 | 1 of 23 | 0 | 3.06 |
| Real letters, California | default | 0.9 | 18 | 65.43 (59.7–70.3) | 58.89 | 73.61 | 49.76 / 65.82 | 5 of 95 | 2 of 23 | 0 | 2.67 |
| Real letters, California | reader | 0.8.3 | 18 | 68.87 (64–73) | 62.08 | 77.31 | 53.92 / 56.59 | 5 of 95 | 3 of 23 | 0 | 2.17 |
| Real letters, California | reader | 0.9 | 18 | 68.99 (63.8–73.5) | 61.99 | 77.78 | 53.03 / 72.06 | 5 of 95 | 2 of 23 | 0 | 2.61 |
| English and mixed | default | 0.8.3 | 94 | 61.79 (56.3–69) | 59.09 | 64.74 | 49.21 / 53 | 28 of 296 | 4 of 50 | 1 | 2.57 |
| English and mixed | default | 0.9 | 94 | 71.69 (67.7–75.4) | 68.74 | 74.9 | 61.75 / 71.2 | 28 of 296 | 4 of 50 | 0 | 1.55 |
| English and mixed | reader | 0.8.3 | 94 | 76.94 (73.3–81) | 74.03 | 80.08 | 66.45 / 78.34 | 30 of 296 | 7 of 50 | 0 | 1 |
| English and mixed | reader | 0.9 | 94 | 77.07 (73.4–81.1) | 73.77 | 80.68 | 68.94 / 82.09 | 28 of 296 | 4 of 50 | 0 | 1.41 |

## By status, micro-F1

| Status | default 0.8.3 | default 0.9 | reader 0.8.3 | reader 0.9 |
| --- | --: | --: | --: | --: |
| Exposed | 75.06 | 85.5 | 90.12 | 89.96 |
| Possible | 63.47 | 71.43 | 78.57 | 79.6 |
| Not exposed | 48.74 | 68.18 | 73.91 | 73.38 |
| Named without a claim | 55.45 | 60.25 | 64.16 | 63.9 |
| Contradictory | 33.33 | 66.67 | 80 | 88.89 |

## Confusion, default 0.9

Rows: expected. Columns: read. "–": absent.

| | C | P | X | U | D | – |
| --- | --: | --: | --: | --: | --: | --: |
| C | 342 | 13 | 0 | 14 | 0 | 33 |
| P | 7 | 70 | 0 | 13 | 0 | 11 |
| X | 6 | 2 | 45 | 23 | 1 | 6 |
| U | 18 | 6 | 1 | 166 | 0 | 39 |
| D | 2 | 0 | 0 | 0 | 3 | 0 |
| – | 23 | 4 | 3 | 105 | 0 |  |

## By category, F1

A category seen once or twice proves nothing: read this as a list of weak spots.

| Category | default 0.8.3 | default 0.9 | reader 0.9 |
| --- | --: | --: | --: |
| `calls` | 0 | 0 | 0 |
| `contract` | 0 | 0 | 0 |
| `appointments` | 34.78 | 19.05 | 34.78 |
| `identity` | 19.05 | 19.05 | 38.1 |
| `judicial` | 26.67 | 26.67 | 26.67 |
| `disability` | 57.14 | 28.57 | 85.71 |
| `session` | 28.57 | 28.57 | 28.57 |
| `loan` | 42.11 | 31.58 | 42.11 |
| `biometric` | 33.33 | 33.33 | 33.33 |
| `grades` | 33.33 | 33.33 | 66.67 |
| `recordings` | 66.67 | 33.33 | 66.67 |
| `token` | 33.33 | 33.33 | 66.67 |
| `purchases` | 27.59 | 35.71 | 48.28 |
| `family` | 60 | 40 | 60 |
| `jobtitle` | 0 | 40 | 40 |
| `apikey` | 50 | 50 | 100 |
| `evaluation` | 0 | 50 | 50 |
| `expiry` | 50 | 50 | 75 |
| `gender` | 80 | 50 | 50 |
| `location` | 37.5 | 50 | 37.5 |
| `mac` | 50 | 50 | 50 |
| `passkey` | 100 | 50 | 50 |
| `preferences` | 50 | 50 | 50 |
| `savings` | 25 | 50 | 50 |
| `wallet` | 50 | 50 | 100 |
| `transactions` | 52.17 | 52.17 | 52.17 |
| `student` | 40 | 53.33 | 53.33 |
| `messages` | 18.18 | 54.55 | 36.36 |
| `contacts` | 57.14 | 57.14 | 57.14 |
| `payslip` | 40 | 60 | 60 |
| `tax` | 60 | 60 | 60 |
| `insurance` | 61.54 | 61.54 | 61.54 |
| `customerid` | 62.5 | 62.5 | 62.5 |
| `claim` | 0 | 66.67 | 66.67 |
| `device` | 66.67 | 66.67 | 66.67 |
| `emergency` | 66.67 | 66.67 | 66.67 |
| `employer` | 50 | 66.67 | 66.67 |
| `social` | 0 | 66.67 | 66.67 |
| `support` | 66.67 | 66.67 | 66.67 |
| `travel` | 88.89 | 66.67 | 66.67 |
| `bank` | 61.22 | 69.39 | 77.55 |
| `otp` | 57.14 | 71.43 | 85.71 |
| `health` | 61.11 | 72.22 | 72.22 |
| `card` | 50 | 73.02 | 73.02 |
| `password` | 61.54 | 73.08 | 76.92 |
| `pin` | 73.68 | 73.68 | 84.21 |
| `proof` | 63.16 | 73.68 | 84.21 |
| `ssn` | 80.95 | 74.42 | 88.37 |
| `idcard` | 76.19 | 76.19 | 76.19 |
| `firstname` | 78.57 | 78.57 | 78.57 |
| `cardpartial` | 40 | 80 | 80 |
| `cv` | 80 | 80 | 80 |
| `hash` | 93.33 | 80 | 80 |
| `iban` | 80 | 80 | 100 |
| `invoice` | 80 | 80 | 80 |
| `licence` | 80 | 80 | 80 |
| `logs` | 40 | 80 | 100 |
| `phone` | 71.58 | 80 | 86.32 |
| `photo` | 66.67 | 80 | 66.67 |
| `prescription` | 80 | 80 | 80 |
| `totp` | 40 | 80 | 80 |
| `vehicle` | 60 | 80 | 100 |
| `address` | 74.29 | 81.9 | 91.43 |
| `username` | 63.16 | 84.21 | 78.95 |
| `balance` | 57.14 | 85.71 | 85.71 |
| `intimate` | 57.14 | 85.71 | 85.71 |
| `signature` | 57.14 | 85.71 | 85.71 |
| `software` | 85.71 | 85.71 | 57.14 |
| `birthdate` | 80.77 | 88.46 | 88.46 |
| `name` | 76.84 | 89.47 | 94.74 |
| `email` | 71.33 | 89.51 | 90.91 |
| `cvv` | 72.73 | 90.91 | 90.91 |
| `income` | 72.73 | 90.91 | 90.91 |
| `ip` | 72.73 | 90.91 | 90.91 |
| `creditscore` | 88.24 | 94.12 | 100 |
| `absences` | 0 | 100 | 100 |
| `benefits` | 100 | 100 | 100 |
| `bic` | 100 | 100 | 100 |
| `birthcert` | 100 | 100 | 100 |
| `birthplace` | 66.67 | 100 | 100 |
| `employeeid` | 60 | 100 | 100 |
| `genetic` | 100 | 100 | 100 |
| `history` | 100 | 100 | 100 |
| `loyalty` | 100 | 100 | 100 |
| `mutual` | 100 | 100 | 100 |
| `nationality` | 100 | 100 | 100 |
| `passport` | 100 | 100 | 100 |
| `privatekey` | 0 | 100 | 100 |
| `question` | 100 | 100 | 100 |
| `recovery` | 33.33 | 100 | 100 |
| `refresh` | 0 | 100 | 100 |
| `residence` | 100 | 100 | 100 |
| `workaddress` | 50 | 100 | 100 |
