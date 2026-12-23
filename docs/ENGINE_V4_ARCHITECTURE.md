# Exposure engine 4

Engine 4 finds data names with rules, then reads what the letter says about them with a small language model that runs on the device. The person settles what remains doubtful. The model is optional: without it, a small learned table does the reading and asks more questions.

```mermaid
flowchart LR
  T[Text] --> N[1 Normalize]
  N --> D[2 Split report and advice]
  D --> C[3 Find data names]
  C --> M{Model installed?}
  M -- yes --> R[4 Read claims: model]
  M -- no --> E[4 Read claims: clues and learned table]
  R --> J[5 Judge: accept, ask, set apart]
  E --> J
  J --> P[6 Person confirms or corrects]
  P --> S[7 Statuses, risks, plan]
```

| Step             | File                                                    | What it does                                                                                                                                                                  |
| ---------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Normalize        | `lib/spans.ts`                                          | Rejoins lines cut by PDFs, accents, scanning errors. Keeps the position of every word                                                                                         |
| Split            | `lib/document.ts`                                       | Separates what the letter reports from its advice pages, by section titles and typical sentences. `lib/understand.ts` gives each sentence a [role](DOCUMENT_UNDERSTANDING.md) |
| Find             | `taxonomy.ts`                                           | 93 categories in 13 families ([list](TAXONOMY.md)), with everyday synonyms. Deliberately broad: the model can answer "not a data item"                                        |
| Read             | `lib/tokenizer.ts`, `lib/reader.ts`, `reader.worker.ts` | One pass over the text, then one answer per category: reported, possible, excluded, no claim, contradictory, or not a data item                                               |
| Read, without it | `engine.ts`                                             | Rules: clauses, reach of negations (`lib/scope.ts`), time, several incidents                                                                                                  |
| Judge            | `lib/judge.ts`                                          | [Safety policy](CLASSIFICATION_SAFETY.md). Attaches the sentences and the limits                                                                                              |
| Not understood   | `lib/unread.ts`                                         | Lists members of a data list that no category recognizes                                                                                                                      |
| Confirm          | `Review.tsx`                                            | Questions first, then accepted items, then mentions found in the advice                                                                                                       |

### Without the download, since 0.9

Hand-written rules had stopped improving: each new exception broke another. The default reading now works in three stages.

1. **Clues.** For each mention of a data name, `lib/arbiter.ts` lists what surrounds it: verbs, negations, the role of the sentence, the clause, the section, and what the rules of `engine.ts` would answer.
2. **A learned table.** `lib/arbiter-data.ts` holds one small weight per clue, learned from 3,181 notices. It is part of the page: nothing more to download, and the same text always gives the same answer. During training, the answer of the rules is hidden half of the time, so that the table does not simply repeat it.
3. **No good news from the machine.** AfterLeak never suggests that data was spared. When a sentence contains a denial, it shows that sentence **and the next two**, which may take it back, and asks a neutral question. An earlier design kept a list of traps ("except you", "we first told you"). An independent AI audit showed that any trap missing from the list got through, so the list was removed.

With the precise reader installed, its scores and those of the table are combined (70% and 30%).

The table is trained by `research/arbiter.mjs`. Its scores order the answers; they are not probabilities.

The model never writes text and never chooses an action. Instructions hidden in a notice cannot do more than shift one of six scores.

## The model

- **Base:** `MoritzLaurer/multilingual-MiniLMv2-L6-mnli-xnli` (revision `0a71e92a985b`), MIT licence, 6 layers. Its vocabulary was cut from 250,002 to 33,012 pieces to keep French and English only.
- **Training:** on the development corpora of this repository, all fictional, and on public breach letters whose text is not redistributed. `research/` holds every script.
- **Files:** weights stored on 8 bits, computed in full precision. True 8-bit arithmetic was tried first and cost 3 to 12 points of F1, so it was rejected.
- **Runtime:** ONNX Runtime Web 1.31.1 (MIT), WebAssembly, one thread, in a worker.

## Download and privacy

The reader is downloaded only when the person clicks, after seeing its size. It comes from the same site. Each file is checked against a SHA-256 written in the application; a different file is refused. It is then kept for offline use. The notice goes to the worker on the same device, never to the network.

WebAssembly needs `'wasm-unsafe-eval'` in the site's policy. The page itself keeps a stricter policy without it, so only the worker can use it.

## Technologies studied

| Option                           | Licence    | Verdict                                                                                                            |
| -------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------ |
| ONNX Runtime Web, WebAssembly    | MIT        | **Chosen.** Runs in Chromium, Firefox and WebKit; works offline                                                    |
| Transformers.js 4.3.2            | Apache-2.0 | Not needed: a wrapper around the same runtime. A 100-line tokenizer replaced it, identical on 1,962 of 1,963 texts |
| WebGPU                           | —          | Not needed at this size. Not available everywhere                                                                  |
| Zero-shot NLI models             | MIT        | Tested, rejected: see [comparison](history/ENGINE_COMPARISON.md)                                                   |
| Multilingual E5 small, 12 layers | MIT        | Tested: no better than 6 layers, 41 MB larger before compression                                                   |
| Embedding similarity             | —          | Not tested: a vector for a sentence does not tell which item is denied                                             |
| Syntactic parsers                | varies     | Not tested: needs one model per language and still leaves the meaning to rules                                     |
| Large local language model       | varies     | Not tested: hundreds of megabytes or more, unsuited to phones                                                      |

## Licence caution

The base model is published under MIT, but its authors trained it on XNLI and MultiNLI, whose own terms differ. XNLI is generally distributed for non-commercial use. AfterLeak is free and non-commercial. **Anyone planning commercial reuse should have this checked** or retrain from `microsoft/Multilingual-MiniLM-L12-H384`.
