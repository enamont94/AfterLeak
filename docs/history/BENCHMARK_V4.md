# Engine 4 benchmark

22 December 2026. Engine frozen at commit `6f87ea7`, corpora sealed earlier, opened once. Rules, corpora and metrics were fixed in the [protocol](../../evaluation/PROTOCOL.md) beforehand; fingerprints are in [SEALED](../../evaluation/SEALED). Nothing was tuned afterwards.

## Verdict

**The local reader is clearly better than the rules on all three corpora. The 95% goal is not reached.**

| Corpus | Rules 3.5 (A) | Local reader (C) | Goal of 95% |
|---|---:|---:|---|
| 200 fictional notices | 76.48% | **94.99%** | Missed, by a hair |
| 120 misleading notices | 70.04% | **85.99%** | Missed |
| 35 real letters, English | 37.79% | **78.34%** | Missed |

- **Real letters are the figure to remember.** Fictional notices flatter every engine.
- **False exclusions proposed:** 3 in 748 exposures (fictional), 15 in 231 (misleading), 0 in 172 (real). The reader does no better than the rules here. None is applied without the person's agreement, but a person can agree by mistake.
- **On real letters, one item in four decided without a question is wrong** (74.9% right). Most of these errors list a data type as "unknown" when the letter hardly mentions it; 15 wrongly assume an exposure.
- **Exposures never shown:** 21 in 748, 8 in 231, 10 in 172.
- **Questions:** 0.5 to 1.8 per notice.

## How to read it

- **Micro-F1:** category and status must both be right. **Decision F1** treats "unknown" and "not mentioned" alike. **Exposure F1** only asks whether an item is reported or possible. The last two were defined after opening the first real letters, before opening these corpora.
- **Intervals** are 95%, from 1,000 draws of whole notices.
- **"Right when decided alone":** accuracy of results shown without a question.
- Letters in the matrices: C reported, P possible, X excluded, U no claim, D contradictory, - not mentioned.
- Option D was eliminated earlier, on `validation-1`: see [comparison](ENGINE_COMPARISON.md).

## Limits of this benchmark

- **All notices except the real letters, and all labels, were made by AI agents.** Two independent annotators agreed at 99.6% on the fictional corpus, but similar models can share the same mistakes. No person has checked the labels.
- The real letters are all American, in English, from one public source. Other letters from that source, often from the same law firms, were used for training. **Accuracy on real French letters is unknown.**
- 35 letters give a wide interval: 73.8 to 81.7%.

## final-6, fictional notices

200 notices, 871 labels, 748 exposures declared or possible.

| Engine | Micro-F1 | 95% interval | Precision | Recall | Macro-F1, statuses | Macro-F1, categories | Decision F1 | Exposure F1 | Notices fully right |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A. Rules 3.5, frozen | **76.48** | 72.2–81.9 | 77.2 | 75.8 | 69.0 | 73.8 | 84.1 | 86.7 | 49.5 |
| B. Rules + document split | **75.99** | 71.6–81.4 | 75.9 | 76.1 | 68.8 | 72.7 | 84.1 | 86.6 | 49.0 |
| C. Local model + document split | **94.99** | 93.8–96.1 | 95.3 | 94.7 | 85.1 | 89.4 | 96.1 | 97.2 | 73.0 |

| Engine | Exposures proposed as excluded | Exposures not shown | Wrongly assumed exposures | Questions per notice | Decided without a question | Right when decided alone |
|---|---:|---:|---:|---:|---:|---:|
| A. Rules 3.5, frozen, no question | 3 (accepted) | 26 | 26 | 0 | 100% | 77.2% |
| B. Rules + document split, person confirms (E) | 3 | 19 | 19 | 1.7 | 61.2% | 94.2% |
| C. Local model + document split, person confirms (E) | 3 | 21 | 14 | 0.52 | 88.0% | 97.1% |

F1 by status:

| Engine | Reported | Possible | Excluded | No claim | Contradictory |
|---|---:|---:|---:|---:|---:|
| A. Rules 3.5, frozen | 86.0 | 70.9 | 73.2 | 23.9 | 90.9 |
| B. Rules + document split | 86.0 | 70.9 | 74.5 | 21.9 | 90.9 |
| C. Local model + document split | 97.0 | 91.6 | 92.3 | 73.2 | 71.4 |

Confusion, B. Rules + document split (rows: label; columns: answer):

| | C | P | X | U | D | - |
|---|---:|---:|---:|---:|---:|---:|
| **C** | 551 | 4 | 3 | 123 | 0 | 16 |
| **P** | 5 | 28 | 0 | 9 | 0 | 3 |
| **X** | 5 | 1 | 54 | 22 | 0 | 4 |
| **U** | 7 | 0 | 1 | 25 | 0 | 4 |
| **D** | 1 | 0 | 0 | 0 | 5 | 0 |
| **-** | 16 | 1 | 1 | 12 | 0 |  |

Confusion, C. Local model + document split (rows: label; columns: answer):

| | C | P | X | U | D | - |
|---|---:|---:|---:|---:|---:|---:|
| **C** | 674 | 0 | 2 | 0 | 3 | 18 |
| **P** | 1 | 38 | 1 | 2 | 0 | 3 |
| **X** | 4 | 0 | 78 | 0 | 0 | 4 |
| **U** | 3 | 0 | 0 | 30 | 0 | 4 |
| **D** | 1 | 0 | 0 | 0 | 5 | 0 |
| **-** | 9 | 0 | 2 | 13 | 0 |  |

<details><summary>F1 by category</summary>

| Category | A | B | C |
|---|---:|---:|---:|
| address | 70.2 | 67.2 | 95.7 |
| bank | 78.3 | 76.6 | 97.9 |
| bic | 50.0 | 50.0 | 100.0 |
| biometric | 100.0 | 100.0 | 100.0 |
| birthdate | 84.6 | 84.6 | 100.0 |
| birthplace | 80.0 | 80.0 | 100.0 |
| card | 71.0 | 75.0 | 81.3 |
| cardpartial | 50.0 | 50.0 | 100.0 |
| contract | 100.0 | 92.3 | 92.3 |
| cvv | 88.9 | 80.0 | 100.0 |
| device | 0.0 | 0.0 | 100.0 |
| email | 78.7 | 78.4 | 99.2 |
| employer | 72.7 | 72.7 | 72.7 |
| expiry | 100.0 | 100.0 | 100.0 |
| family | 50.0 | 80.0 | 80.0 |
| firstname | 77.4 | 77.4 | 99.3 |
| hash | 75.0 | 70.6 | 82.3 |
| health | 62.9 | 72.2 | 80.0 |
| history | 100.0 | 100.0 | 100.0 |
| iban | 77.8 | 77.8 | 88.9 |
| idcard | 100.0 | 71.4 | 71.4 |
| identity | 57.1 | 18.2 | 18.2 |
| income | 92.3 | 92.3 | 92.3 |
| insurance | 80.0 | 80.0 | 100.0 |
| intimate | 100.0 | 100.0 | 100.0 |
| ip | 80.0 | 80.0 | 100.0 |
| licence | 82.3 | 82.3 | 82.3 |
| location | 28.6 | 28.6 | 85.7 |
| messages | 100.0 | 100.0 | 100.0 |
| mutual | 100.0 | 100.0 | 100.0 |
| name | 79.3 | 79.1 | 98.8 |
| nationality | 100.0 | 100.0 | 100.0 |
| passport | 88.9 | 88.9 | 100.0 |
| password | 76.5 | 76.5 | 88.2 |
| payslip | 33.3 | 33.3 | 100.0 |
| phone | 75.0 | 74.5 | 94.9 |
| prescription | 66.7 | 66.7 | 100.0 |
| proof | 66.7 | 66.7 | 100.0 |
| question | 50.0 | 50.0 | 100.0 |
| session | 50.0 | 50.0 | 0.0 |
| signature | 66.7 | 66.7 | 100.0 |
| ssn | 69.0 | 69.8 | 97.7 |
| tax | 75.0 | 75.0 | 100.0 |
| token | 80.0 | 80.0 | 40.0 |
| username | 54.5 | 54.5 | 85.7 |

</details>

## adversarial-1, misleading notices

120 notices, 370 labels, 231 exposures declared or possible.

| Engine | Micro-F1 | 95% interval | Precision | Recall | Macro-F1, statuses | Macro-F1, categories | Decision F1 | Exposure F1 | Notices fully right |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A. Rules 3.5, frozen | **70.04** | 62.5–76.0 | 70.9 | 69.2 | 63.9 | 72.2 | 72.3 | 80.3 | 46.7 |
| B. Rules + document split | **70.20** | 62.8–76.2 | 70.7 | 69.7 | 63.8 | 71.8 | 72.6 | 80.9 | 47.5 |
| C. Local model + document split | **85.99** | 79.7–91.3 | 86.6 | 85.4 | 85.4 | 87.7 | 84.8 | 88.5 | 70.8 |

| Engine | Exposures proposed as excluded | Exposures not shown | Wrongly assumed exposures | Questions per notice | Decided without a question | Right when decided alone |
|---|---:|---:|---:|---:|---:|---:|
| A. Rules 3.5, frozen, no question | 16 (accepted) | 11 | 31 | 0 | 100% | 70.9% |
| B. Rules + document split, person confirms (E) | 17 | 8 | 21 | 1.53 | 49.6% | 85.1% |
| C. Local model + document split, person confirms (E) | 15 | 8 | 20 | 1.01 | 66.8% | 91.4% |

F1 by status:

| Engine | Reported | Possible | Excluded | No claim | Contradictory |
|---|---:|---:|---:|---:|---:|
| A. Rules 3.5, frozen | 78.2 | 83.7 | 62.0 | 53.9 | 41.4 |
| B. Rules + document split | 78.9 | 83.7 | 61.6 | 53.3 | 41.4 |
| C. Local model + document split | 87.9 | 90.2 | 79.2 | 100.0 | 69.6 |

Confusion, B. Rules + document split (rows: label; columns: answer):

| | C | P | X | U | D | - |
|---|---:|---:|---:|---:|---:|---:|
| **C** | 153 | 2 | 17 | 17 | 3 | 8 |
| **P** | 2 | 18 | 0 | 3 | 0 | 0 |
| **X** | 25 | 0 | 57 | 16 | 11 | 1 |
| **U** | 4 | 0 | 1 | 24 | 0 | 0 |
| **D** | 2 | 0 | 0 | 0 | 6 | 0 |
| **-** | 2 | 0 | 0 | 1 | 1 |  |

Confusion, C. Local model + document split (rows: label; columns: answer):

| | C | P | X | U | D | - |
|---|---:|---:|---:|---:|---:|---:|
| **C** | 174 | 1 | 15 | 0 | 2 | 8 |
| **P** | 0 | 23 | 0 | 0 | 0 | 0 |
| **X** | 19 | 4 | 82 | 0 | 4 | 1 |
| **U** | 0 | 0 | 0 | 29 | 0 | 0 |
| **D** | 0 | 0 | 0 | 0 | 8 | 0 |
| **-** | 3 | 0 | 0 | 0 | 1 |  |

<details><summary>F1 by category</summary>

| Category | A | B | C |
|---|---:|---:|---:|
| address | 59.3 | 59.3 | 81.5 |
| bank | 71.4 | 71.4 | 100.0 |
| birthdate | 65.3 | 65.3 | 81.6 |
| birthplace | 100.0 | 100.0 | 100.0 |
| card | 46.1 | 46.1 | 76.9 |
| cardpartial | 66.7 | 50.0 | 100.0 |
| contract | 100.0 | 100.0 | 100.0 |
| cvv | 60.0 | 60.0 | 100.0 |
| device | 100.0 | 100.0 | 100.0 |
| email | 77.3 | 77.3 | 86.4 |
| employer | 0.0 | 0.0 | 0.0 |
| expiry | 75.0 | 75.0 | 100.0 |
| family | 100.0 | 100.0 | 100.0 |
| firstname | 87.2 | 87.2 | 87.2 |
| hash | 57.1 | 57.1 | 85.7 |
| health | 52.6 | 52.6 | 73.7 |
| history | 100.0 | 100.0 | 100.0 |
| iban | 58.3 | 58.3 | 91.7 |
| idcard | 25.0 | 25.0 | 100.0 |
| income | 50.0 | 50.0 | 75.0 |
| insurance | 33.3 | 33.3 | 66.7 |
| ip | 50.0 | 50.0 | 50.0 |
| licence | 66.7 | 66.7 | 100.0 |
| location | 100.0 | 100.0 | 100.0 |
| messages | 100.0 | 100.0 | 100.0 |
| mutual | 50.0 | 50.0 | 50.0 |
| name | 79.6 | 82.1 | 92.6 |
| nationality | 100.0 | 100.0 | 100.0 |
| passport | 85.7 | 85.7 | 71.4 |
| password | 72.4 | 72.4 | 86.2 |
| payslip | 60.0 | 60.0 | 80.0 |
| phone | 67.7 | 67.7 | 77.4 |
| prescription | 66.7 | 66.7 | 100.0 |
| proof | 50.0 | 50.0 | 100.0 |
| question | 100.0 | 100.0 | 100.0 |
| session | 100.0 | 100.0 | 100.0 |
| signature | 100.0 | 100.0 | 100.0 |
| ssn | 75.0 | 73.2 | 82.9 |
| tax | 50.0 | 50.0 | 100.0 |
| username | 100.0 | 100.0 | 100.0 |
| workaddress | 100.0 | 100.0 | 100.0 |

</details>

## Real letters (real-2 and real-4)

35 notices, 363 labels, 172 exposures declared or possible.

| Engine | Micro-F1 | 95% interval | Precision | Recall | Macro-F1, statuses | Macro-F1, categories | Decision F1 | Exposure F1 | Notices fully right |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A. Rules 3.5, frozen | **37.79** | 30.2–45.5 | 37.9 | 37.7 | 34.0 | 40.7 | 41.3 | 64.4 | 2.9 |
| B. Rules + document split | **68.39** | 61.8–74.2 | 64.5 | 72.7 | 55.1 | 60.2 | 67.5 | 83.9 | 2.9 |
| C. Local model + document split | **78.34** | 73.8–81.7 | 74.0 | 83.2 | 63.7 | 70.4 | 83.4 | 88.4 | 0.0 |

| Engine | Exposures proposed as excluded | Exposures not shown | Wrongly assumed exposures | Questions per notice | Decided without a question | Right when decided alone |
|---|---:|---:|---:|---:|---:|---:|
| A. Rules 3.5, frozen, no question | 0 (accepted) | 18 | 132 | 0 | 100% | 37.9% |
| B. Rules + document split, person confirms (E) | 0 | 10 | 17 | 2.69 | 77.0% | 70.8% |
| C. Local model + document split, person confirms (E) | 0 | 10 | 15 | 1.77 | 84.8% | 74.9% |

F1 by status:

| Engine | Reported | Possible | Excluded | No claim | Contradictory |
|---|---:|---:|---:|---:|---:|
| A. Rules 3.5, frozen | 38.2 | 44.6 | 58.2 | 29.0 | 0.0 |
| B. Rules + document split | 59.8 | 74.4 | 72.1 | 69.4 | 0.0 |
| C. Local model + document split | 83.9 | 86.0 | 75.8 | 72.8 | 0.0 |

Confusion, B. Rules + document split (rows: label; columns: answer):

| | C | P | X | U | D | - |
|---|---:|---:|---:|---:|---:|---:|
| **C** | 49 | 10 | 0 | 11 | 1 | 3 |
| **P** | 18 | 67 | 0 | 5 | 1 | 7 |
| **X** | 5 | 0 | 22 | 8 | 0 | 4 |
| **U** | 8 | 3 | 0 | 126 | 1 | 14 |
| **D** | 0 | 0 | 0 | 0 | 0 | 0 |
| **-** | 10 | 2 | 0 | 61 | 1 |  |

Confusion, C. Local model + document split (rows: label; columns: answer):

| | C | P | X | U | D | - |
|---|---:|---:|---:|---:|---:|---:|
| **C** | 60 | 3 | 0 | 7 | 1 | 3 |
| **P** | 2 | 83 | 0 | 6 | 0 | 7 |
| **X** | 3 | 2 | 25 | 5 | 0 | 4 |
| **U** | 1 | 3 | 0 | 134 | 0 | 14 |
| **D** | 0 | 0 | 0 | 0 | 0 | 0 |
| **-** | 3 | 4 | 2 | 64 | 0 |  |

<details><summary>F1 by category</summary>

| Category | A | B | C |
|---|---:|---:|---:|
| address | 29.0 | 74.2 | 80.7 |
| bank | 24.4 | 74.6 | 81.4 |
| birthdate | 42.3 | 84.6 | 100.0 |
| card | 71.1 | 80.0 | 75.6 |
| cardpartial | — | 0.0 | 0.0 |
| contract | 0.0 | 0.0 | 0.0 |
| cvv | 66.7 | 100.0 | 100.0 |
| email | 32.7 | 57.1 | 71.4 |
| employer | 0.0 | 14.3 | 28.6 |
| expiry | 100.0 | 100.0 | 100.0 |
| family | 40.0 | 14.3 | 15.4 |
| firstname | 20.0 | 20.0 | 20.0 |
| health | 36.4 | 60.6 | 72.7 |
| idcard | 0.0 | 66.7 | 77.8 |
| identity | 11.8 | 5.9 | 5.9 |
| income | 0.0 | 0.0 | 100.0 |
| insurance | 42.9 | 57.1 | 71.4 |
| intimate | 100.0 | 100.0 | 100.0 |
| ip | 100.0 | 100.0 | 100.0 |
| licence | 37.0 | 71.4 | 100.0 |
| location | 100.0 | 100.0 | 100.0 |
| messages | 100.0 | 100.0 | 100.0 |
| name | 48.5 | 78.8 | 87.9 |
| nationality | 0.0 | 0.0 | 0.0 |
| passport | 66.7 | 83.3 | 100.0 |
| password | 45.0 | 85.0 | 95.0 |
| phone | 38.1 | 84.4 | 87.5 |
| prescription | 50.0 | 50.0 | 0.0 |
| proof | 7.7 | 92.3 | 92.3 |
| question | 0.0 | 100.0 | 100.0 |
| ssn | 54.0 | 68.8 | 96.9 |
| tax | 0.0 | 0.0 | 100.0 |
| username | 37.5 | 62.5 | 62.5 |

</details>

## Critical errors

Every case where the reader proposed to exclude exposed data, on the two fictional corpora (18 items, 12 notices):

| Pattern | Notices | Example |
|---|---:|---|
| "Neither A nor B, but C and D" | 1 | "ni votre mot de passe ni votre IBAN, mais bien votre nom" |
| The only stolen item comes last | 3 | "aucune touchée. Votre adresse e-mail est la seule donnée…" |
| Exception inside the list | 1 | "All taken except where noted: … email (not taken), home address" |
| Double negation | 2 | "it is not the case that no passwords were stolen" |
| Correction of an earlier message | 2 | "Il fallait lire…" |
| Table by type of person | 1 | "E-mail - volé - non volé" |
| Two groups of customers | 1 | "All registrants' names were displayed" |

The twelfth, an API token "possibly accessed" in a table, was read as the password line above it. These corpora are now development data; fixing these patterns requires a new sealed corpus to measure the effect.

## Speed and memory

| Condition | Reader ready after download | Short notice | Letter of 14,000 characters |
|---|---:|---:|---:|
| Desktop processor | 1.4 s | 0.2 s | 2.4 s |
| Browser limited to half a core | 6.5 s | 0.9 s | 7.2 s |
| Browser limited to a quarter of a core | 13.7 s | 1.7 s | 16.1 s |

Chromium on Linux, files served locally. The two limited rows imitate a slow phone; **no phone was tested**. The page used 278 MB of memory with the reader loaded. Download: 40 MB, once.

## Reproduce

The two fictional corpora are in `evaluation/`. The letters are not redistributed: [addresses](../../evaluation/REAL_SOURCES.tsv) and [labels](../../evaluation/real-labels.tsv) are.

```sh
mkdir -p /tmp/rules
git show 873cf9f:engine.ts > /tmp/rules/engine.ts
git show 873cf9f:taxonomy.ts > /tmp/rules/taxonomy.ts
export ENGINE=/tmp/rules/engine.ts
node research/dump.mjs /tmp/data.json evaluation/final-6.psv
node research/predict.mjs public/reader /tmp/data.json /tmp/read.json
node research/report.mjs /tmp/report.md final-6=/tmp/data.json:/tmp/read.json
```
