# Benchmark of version 0.8.3

23 December 2026. Rules set beforehand: [protocol](../../evaluation/PROTOCOL-7.md). Previous report: [0.8.1](BENCHMARK_0.8.1.md).

**What these figures are.** Automatic measures. The expected answers come from AI agents, not people. Nobody using the product was observed.

## Verdict

**0.8.3 is safer on wordings that were found and fixed, but its scores on unseen texts are those of 0.8.2.** The V1 goals are missed.

## Three tests, three states of the engine

The engine changed between them, so no single figure describes the shipped version on wholly unseen texts.

| Test                                                 | Engine    | Unseen by it?            |                      Exposures never shown | Exposed data suggested as spared |
| ---------------------------------------------------- | --------- | ------------------------ | -----------------------------------------: | -------------------------------: |
| A. 18 real American letters and 80 fictional notices | `2e1d993` | Yes                      |                                  15 of 369 |                                0 |
| B. 80 more fictional notices, 68 French              | `4702b38` | Yes                      |                                   4 of 243 |      **2**, each with a question |
| C. 100 plain sentences by the auditor                | `6fd1334` | Yes                      | 6 of 101, 2 of them quoted as unrecognized |                                0 |
| A and B again                                        | shipped   | **No**, regression check |                                  19 of 612 |                                0 |

Default rules; the reader gives 17 for A, 4 for B and never a wrong "spared". Fingerprints were committed before each opening ([SEALED](../../evaluation/SEALED)).

**Test A missed a serious regression.** An [independent AI auditor](#what-the-audit-found) then found that `2e1d993` ignored "Your passwords were stolen". 98 texts had not shown it. A good score on such a set does not prove safety. After the corrections, B and C were written afresh. The two wrong suggestions of B, two items that "may have been" published or seen, were corrected afterwards, as were two of the four silent misses of C.

### Test B in detail

| Engine         | Micro-F1, 0.8.2 → 0.8.3 | 95% interval | Macro-F1, category / status | Critical exposures missed | Questions per notice | Right when it does not ask |
| -------------- | ----------------------: | -----------: | --------------------------: | ------------------------: | -------------------: | -------------------------: |
| Precise reader |             89.5 → 88.9 |        86–92 |                 82.1 / 88.0 |                   0 of 28 |                  0.9 |                        94% |
| Rules, default |             80.9 → 80.8 |        74–86 |                 76.5 / 70.2 |                   1 of 28 |                  2.4 |                        90% |

Plans on its 64 notices that are not scams, once the questions are answered right: 62 complete with the rules, 63 with the reader, **no urgent action missing out of 96**. With no answer at all: 7 and 1 missing. On 12 messages without a breach, neither engine claimed one.

### What the audit found

An AI agent that had not written the fixes looked for failures in three rounds, with sentences of its own. It is not a human or professional audit.

| Round | Findings                            | Serious                                                                                                                                                                |
| ----- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | 11                                  | "Your passwords…" ignored (new); "without encryption" read as "spared" (old); login details without password advice; "I think my data has leaked" led to an empty plan |
| 2     | 7, and 15 of 83 new sentences wrong | "was not encrypted" read as "spared"; access codes, password manager and patient file missed                                                                           |
| 3     | 5, none critical                    | A card's "code secret" read as a password (corrected)                                                                                                                  |

In round 3, 1 of 21 items really cleared was shown as exposed: "phone numbers were left alone". Not corrected. The [100 sentences](../../evaluation/audit-sentences.mjs) with their expected answers are published.

## Test A in detail

| Unseen texts                    | Engine         | Exposures never shown | Proposed as spared by mistake | Critical exposures missed | Micro-F1, 0.8.2 → 0.8.3 | 95% interval |
| ------------------------------- | -------------- | --------------------: | ----------------------------: | ------------------------: | ----------------------: | -----------: |
| 18 real American letters        | Precise reader |              8 of 104 |                             0 |                   2 of 33 |             72.1 → 74.9 |        70–79 |
|                                 | Rules, default |              8 of 104 |                             0 |                   2 of 33 |             56.1 → 56.1 |        47–64 |
| 80 fictional notices, 68 French | Precise reader |              9 of 265 |                             0 |                   1 of 38 |             90.0 → 90.1 |        87–93 |
|                                 | Rules, default |              7 of 265 |                             0 |                   0 of 38 |             76.9 → 77.0 |        71–83 |

"0" does not mean never: with 369 exposures, the true rate could still reach about 1 in 120.

These scores cannot be compared with those of [0.8.1](BENCHMARK_0.8.1.md): the texts differ.

## Does the person get the right plan?

This matters more than the score. The plan drawn from the answers is compared with the plan drawn from the expected answers. Scams are left out: 18 letters and 64 fictional notices.

| What the person does (simulated)     | Texts     | Engine | Plans complete | Urgent actions missing | Useless actions | Right first action |
| ------------------------------------ | --------- | ------ | -------------: | ---------------------: | --------------: | -----------------: |
| Answers nothing                      | Real      | Rules  |       11 of 18 |               13 of 49 |              29 |           12 of 18 |
|                                      | Real      | Reader |       14 of 18 |                7 of 49 |               9 |           17 of 18 |
|                                      | Fictional | Rules  |       57 of 64 |               8 of 104 |              64 |           58 of 64 |
|                                      | Fictional | Reader |       61 of 64 |               3 of 104 |              35 |           63 of 64 |
| Answers every question right         | Real      | Rules  |       15 of 18 |                2 of 49 |              11 |           16 of 18 |
|                                      | Real      | Reader |       15 of 18 |                4 of 49 |               4 |           18 of 18 |
|                                      | Fictional | Rules  |       62 of 64 |               2 of 104 |               4 |           63 of 64 |
|                                      | Fictional | Reader |       61 of 64 |               3 of 104 |              14 |           63 of 64 |
| Also ticks everything the text names | Real      | Both   |       17 of 18 |            **0 of 49** |        11 and 4 |          16 and 18 |
|                                      | Fictional | Both   |       62 of 64 |           **2 of 104** |        4 and 14 |           63 of 64 |

The last case supposes a person who makes no mistake. It is an upper limit, not a result with people. The two urgent actions missing there are telling the employer and the advice against blackmail: the data that triggers them is not among the 19 common boxes.

0.8.2 and `2e1d993` give the same figures in this table. In the shipped version, browsing history also triggers the advice against blackmail, so on real letters this last row becomes 1 of 50: "history" is not among the common boxes.

On the 61 older letters, the same calculation gives 56 complete plans and 193 of 195 urgent actions: the figures published for 0.8.2 were reproduced.

## Messages that report no breach, and scams

- 12 genuine messages without a breach: the default rules claim nothing. The precise reader wrongly states an exposure in 2 of them: a password once, an IP address once.
- 16 scams: all get the firm warning. 64 genuine messages: none gets it, 4 get a word of caution. On such a small set, the true share of scams caught could be 81%. An earlier test on 100 scams gave 91%.

## Cost for the person

| Texts     | Engine | Questions per notice | Right when it does not ask |
| --------- | ------ | -------------------: | -------------------------: |
| Real      | Rules  |                  4.2 |                        61% |
| Real      | Reader |                  2.6 |                        69% |
| Fictional | Rules  |                  2.5 |                        95% |
| Fictional | Reader |                  0.9 |                        92% |

On the test machine, half of the fictional notices were read in under 0.2 s and half of the letters in under 1.8 s, with about 500 MB of memory. A phone will be slower.

## Limits

- **Few real texts.** 44 letters were drawn at random among those never used; 26 were unusable, mostly because the published copy does not list the data. All are American. **No real French notice** was available.
- **Labels by AI.** Two agents labelled the letters separately: they agree on 87.4% of labels (kappa 0.81) and 98.4% of claims. They can share a mistake.
- **The fictional notices** were written and labelled by one agent.
- The [ten scenarios](../PRE_USER_TEST_REVIEW.md) for the user test were used to find defects. They no longer measure the engine.

## Reproduce

The fictional notices are in [`final-10.psv`](../../evaluation/final-10.psv) and [`final-11.psv`](../../evaluation/final-11.psv). The letters are public but not copied here: [labels and links](../../evaluation/real-6.tsv).

```sh
node research/dump.mjs /tmp/data.json evaluation/final-10.psv
node research/evaluate.mjs /tmp/data.json rules
node research/predict.mjs public/reader /tmp/data.json /tmp/answers.json 0 1
node research/evaluate.mjs /tmp/data.json /tmp/answers.json
```
