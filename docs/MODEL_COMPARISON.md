# Which kind of engine reads best?

23 December 2026. Rule: a new architecture is kept only if its benefit is shown. **Result: the current reader stays, with the small addition of [sentence roles](DOCUMENT_UNDERSTANDING.md).** Two candidates were tested for 0.8.1 and rejected.

**Update for 0.9:** the rules alone were replaced, in the version without download, by a small learned table that weighs clues and uses the rules as one opinion. On the same 178 unseen notices: 64.6 → 74.2. The reader keeps a lead of 5 points ([benchmark](BENCHMARK_RESULTS.md)).

## Overview

| Approach                                                   | Status                               | What it showed                                               |
| ---------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------ |
| Rules alone                                                | Kept as the version without download | Fast, but 67.3% on fictional notices and twice the questions |
| Rules + sentence roles                                     | Kept                                 | Same score as rules alone, within half a point               |
| Trained local reader (0.8.0)                               | Kept                                 | 83.0% on the same texts                                      |
| **Trained reader + sentence roles + new wordings (0.8.1)** | **Shipped**                          | 83.2%, and 67.1% against 66.4% on real letters               |
| Same reader, retrained with more real letters              | **Rejected**                         | No clear gain                                                |
| Named-entity model (NER)                                   | **Rejected**                         | Finds fewer data items, cannot tell exposed from spared      |
| Zero-shot inference model (NLI)                            | Rejected earlier                     | 16% and 34% ([comparison](history/ENGINE_COMPARISON.md))     |
| Large local language model                                 | Not tested                           | Hundreds of megabytes or more, unsuited to phones            |

Compare scores inside one table only: the texts differ.

## Retraining with more real letters

The reader was trained further for four passes on 16 more real letters, 8 French announcements and 700 newer fictional notices. It had never seen the texts below.

| Validation texts          | Current reader | Retrained |
| ------------------------- | -------------: | --------: |
| 35 real letters: micro-F1 |           78.9 |      79.1 |
| — exposures hidden        |              3 |         4 |
| — questions per letter    |           1.83 |      1.91 |
| 160 fictional notices     |           91.7 |      91.8 |
| 120 on sign-in secrets    |           90.5 |      91.2 |

A gain of 0.2 points on real letters, with more questions and one more hidden exposure, does not justify a new 40 MB download for everyone. The lever is probably many more real texts, not 24.

## A named-entity model

[GLiNER small 2.1](https://huggingface.co/urchade/gliner_small-v2.1) finds things from their name, without training. Tested as published, on 17 common types of data and 49 opened texts, only for the first step: noticing that a type of data is mentioned.

|                                    | GLiNER small |         Our word lists |
| ---------------------------------- | -----------: | ---------------------: |
| Items found, of 162                |          106 |                    157 |
| — in 8 French announcements, of 32 |            9 |                     28 |
| Items found by mistake             |           26 |                      7 |
| Time for the 49 texts, one thread  |        122 s | 36 s, reading included |

**This comparison favours our lists**, which were improved on these same texts. A trained NER model could do better on unusual wordings, our main cause of hidden exposures. That needs human-labelled real texts first.

## Practical limits

|                               | Rules                   | Reader (shipped)                                                 | GLiNER small                                    | NLI, mDeBERTa      |
| ----------------------------- | ----------------------- | ---------------------------------------------------------------- | ----------------------------------------------- | ------------------ |
| Download                      | None                    | 40 MB with its runtime                                           | About 610 MB as published (153 million weights) | Not measured here  |
| Memory                        | Not measured            | 453 MB in Node                                                   | Not measured                                    | Not measured       |
| Time per text                 | 68 ms for a long letter | 0.3 s median, 2.4 s at most                                      | 2.5 s on average                                | About 7 s          |
| Works in the browser, offline | Yes                     | Yes                                                              | Not tried                                       | Not tried          |
| Licence                       | MIT                     | MIT, [with a caution](ENGINE_V4_ARCHITECTURE.md#licence-caution) | Apache-2.0                                      | MIT                |
| Notice leaves the device      | No                      | No                                                               | No, if run locally                              | No, if run locally |

Times come from one computer. No phone was tested.
