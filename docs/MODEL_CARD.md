# Model card

AfterLeak ships two small models. Both run on the device. Neither writes text, sends anything or chooses an action.

## Precise reader (optional)

|          |                                                                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Task     | Says what a notice claims about each data item: reported, possible, excluded, no claim, contradictory, or not a data item                   |
| Base     | `MoritzLaurer/multilingual-MiniLMv2-L6-mnli-xnli`, revision `0a71e92a985b`, MIT                                                             |
| Changes  | 6 layers kept, vocabulary cut from 250,002 to 33,012 pieces (French and English), new output layer                                          |
| Training | The sets listed as training in the [dataset card](DATASET_CARD.md), on a processor, with [research/train.py](../research/train.py)          |
| Format   | ONNX, weights stored on 8 bits, computed in 32 bits. True 8-bit arithmetic cost 3 to 12 points and was rejected                             |
| Size     | 40 MB with its runtime, ONNX Runtime Web 1.31.1 (MIT)                                                                                       |
| Download | Only after a click that states the size; checked with SHA-256; can be deleted from the home page; works offline                             |
| Speed    | About 0.3 s for a short notice and 2 to 5 s for a long letter on a desktop processor. Not measured on a phone                               |
| Accuracy | On 61 unseen real letters 67.1%, on 120 fictional notices 83.2% (micro-F1, whole engine). Its score runs 19 points too high on real letters |
| Memory   | 410 to 500 MB in Node during measurements. Not measured on a phone                                                                          |

**It never decides alone.** An exclusion, a contradiction or a low score becomes a question ([policy](CLASSIFICATION_SAFETY.md)). Without it, or if it fails, rules read the text.

**Texts written to deceive it.** The model outputs six scores per item, so an instruction hidden in a notice cannot make it write or do anything. It can still shift a status, as it could mislead a person.

**Licence caution.** The base model is published under MIT, but its authors trained it on XNLI and MultiNLI, whose own terms differ; XNLI is generally distributed for non-commercial use. AfterLeak is free and non-commercial. Have this checked before any commercial reuse, or retrain from `microsoft/Multilingual-MiniLM-L12-H384`. No lawyer has checked it.

## Scam wording reader (built in)

|          |                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------ |
| Task     | Says how much a message reads like a scam                                                                          |
| Method   | Logistic regression on words and word pairs, trained from zero                                                     |
| Training | 1,278 fictional messages, plus breach notices as calm examples, with [research/wording.py](../research/wording.py) |
| Size     | 151 kB before compression, loaded when a text is entered                                                           |
| Speed    | A few milliseconds                                                                                                 |

Two levels: _likely_ from 0.6, _doubtful_ from 0.2. Technical signs, such as a link that hides its destination, count alone. **A low score never means that a message is genuine**, and the screen says so.

Results of both: [benchmark](history/BENCHMARK_0.8.1.md).
