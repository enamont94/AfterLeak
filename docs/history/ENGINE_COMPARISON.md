# Comparison of engine architectures

Question asked: does something other than more rules read notices better, on the same texts, without sending them anywhere?

**Answer: yes, a small trained classifier, combined with a document split and a person who confirms.** This is engine 4. It is better, not good enough to decide alone.

## Results

Micro-F1 of category and status. Columns are different corpora: compare down, never across.

| Architecture                            | validation-1 (160) | Final, fictional (200) | Final, misleading (120) | Final, real letters (35) |
| --------------------------------------- | -----------------: | ---------------------: | ----------------------: | -----------------------: |
| **A.** Rules 3.5                        |             85.67% |                 76.48% |                  70.04% |                   37.79% |
| **B.** Rules + report/advice split      |             86.22% |                 75.99% |                  70.20% |                   68.39% |
| **C.** Local trained classifier + split |             95.61% |             **94.99%** |              **85.99%** |               **78.34%** |
| **D.** Zero-shot NLI, mDeBERTa base     |             34.17% |                      — |                       — |                        — |
| **D.** Zero-shot NLI, MiniLM L6         |             15.83% |                      — |                       — |                        — |

`validation-1` was used to choose; only the final columns are independent. D was eliminated there and not run on the final corpora. Full tables: [BENCHMARK_V4.md](BENCHMARK_V4.md).

**E** is not another reader but a rule of use: the person settles every exclusion, contradiction and doubt.

| With E, final corpora                 | Rules + split (no download) | Local classifier + split |
| ------------------------------------- | --------------------------: | -----------------------: |
| Questions per notice: fictional, real |                   1.7 · 2.7 |                0.5 · 1.8 |
| Right without a question: fictional   |                       94.2% |                    97.1% |
| Right without a question: misleading  |                       85.1% |                    91.4% |
| Right without a question: real        |                       70.8% |                    74.9% |

## What each one teaches

- **A fails for structural reasons.** Rules must foresee each wording: scope of a negation, lists, tables, corrections. Real letters add pages of advice that name bank accounts and social security numbers without saying they leaked. A counts them as exposures: 132 on 35 letters.
- **B fixes that one cause.** It gains 31 points on real letters and nothing on short notices. No model needed, so it always runs.
- **C fixes most of the rest**, except indirect wordings. It still proposes as many wrong exclusions as rules on misleading texts (15 against 16).
- **D looks attractive and fails.** Without training, NLI models do not follow which item a negation covers. They proposed 13 and 35 wrong exclusions on 160 notices. The larger one took 7 seconds per notice on a desktop processor.
- **E is what makes the rest acceptable**, provided people read the questions. That is unproven.

## Choices inside C

| Choice                    | Alternative           | Measured on development data                            | Kept     |
| ------------------------- | --------------------- | ------------------------------------------------------- | -------- |
| 6 layers                  | 12 layers             | 89.95 and 87.01% against 90.24 and 87.01%: no real gain | 6 layers |
| Weights on 8 bits only    | Full 8-bit arithmetic | 3 to 12 points lost                                     | Weights  |
| Trained with real letters | Fictional only        | 77.7% against 66.7% on 16 real letters                  | With     |

## Decision

C + B + E ships as an optional download; B + E runs without it. Automatic reading stays a proposal, never a verdict. If a [test with people](../HUMAN_VALIDATION.md) shows that they confirm without reading, or that a checklist does as well, automatic reading should be removed.
