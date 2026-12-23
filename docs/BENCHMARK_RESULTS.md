# Benchmark of version 0.8.3

23 December 2026. Engine frozen at commit `2e1d993`, with the fingerprints of the sealed texts in the same commit ([SEALED](../evaluation/SEALED)). The texts were then opened once, and the engine was not tuned on them. Rules set beforehand: [protocol](../evaluation/PROTOCOL-7.md). Previous report: [0.8.1](history/BENCHMARK_0.8.1.md).

**What these figures are.** Automatic measures. The expected answers come from AI agents, not people. Nobody using the product was observed.

## Verdict

**The fixes of 0.8.3 correct the defects they aimed at, but hardly change the results on unseen texts.** No exposed data was proposed as spared. The V1 goals are missed.

| Unseen texts                    | Engine         | Exposures never shown | Proposed as spared by mistake | Critical exposures missed | Micro-F1, 0.8.2 → 0.8.3 | 95% interval |
| ------------------------------- | -------------- | --------------------: | ----------------------------: | ------------------------: | ----------------------: | -----------: |
| 18 real American letters        | Precise reader |              8 of 104 |                             0 |                   2 of 33 |             72.1 → 74.9 |        70–79 |
|                                 | Rules, default |              8 of 104 |                             0 |                   2 of 33 |             56.1 → 56.1 |        47–64 |
| 80 fictional notices, 68 French | Precise reader |              9 of 265 |                             0 |                   1 of 38 |             90.0 → 90.1 |        87–93 |
|                                 | Rules, default |              7 of 265 |                             0 |                   0 of 38 |             76.9 → 77.0 |        71–83 |

"0" does not mean never: with 369 exposures, the true rate could still reach about 1 in 120.

These scores cannot be compared with those of [0.8.1](history/BENCHMARK_0.8.1.md): the texts differ.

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

0.8.2 and 0.8.3 give the same figures in this table.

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
- The [ten scenarios](PRE_USER_TEST_REVIEW.md) for the user test were used to find defects. They no longer measure the engine.

## Reproduce

The fictional notices are in [`evaluation/final-10.psv`](../evaluation/final-10.psv). The letters are public but not copied here: [labels and links](../evaluation/real-6.tsv).

```sh
node research/dump.mjs /tmp/data.json evaluation/final-10.psv
node research/evaluate.mjs /tmp/data.json rules
node research/predict.mjs public/reader /tmp/data.json /tmp/answers.json 0 1
node research/evaluate.mjs /tmp/data.json /tmp/answers.json
```
