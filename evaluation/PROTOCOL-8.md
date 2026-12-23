# Protocol of the 0.9 benchmark

Written and committed before the engine of the same commit read any of these corpora.

| Name         | Content                                                                      | Labels                                                   | Role                         |
| ------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------- |
| `final-12fr` | 80 fictional French notices                                                  | One AI annotator, from a brief that never saw the engine | Score for French             |
| `final-12en` | 80 fictional notices, 76 English and 4 mixed                                 | Same                                                     | Score for English            |
| `real-7`     | 24 real letters to individuals, filed with the California Attorney General   | Two AI annotators, separately, then an AI adjudicator    | **Main test**, English       |
| `real-fr-3`  | 21 real public texts in French (Quebec, federal Canada, Switzerland, France) | Same                                                     | **Main test**, French, small |

Agreement of the two annotators: 235 of 253 labels on `real-7`, 104 of 108 on `real-fr-3`. The adjudicator sees both answers without knowing whose they are, and nothing else.

## Rules

1. The engine is frozen by this commit. Each corpus is read once by 0.8.3 (`6ddb1d8`) and by the frozen engine, with and without the downloaded reader.
2. **Measures**, with sizes and 95% intervals: exposures not shown, exposures proposed as spared, critical recall, micro-F1 and macro-F1, per language, per category and per status, false alerts, questions per notice, share of useless questions.
3. **The plan is measured too**: urgent actions missing or useless, for someone who answers every question correctly, who answers "I do not know" to every question, and who makes simulated mistakes.
4. **Gates:** critical recall 99%, F1 95% overall and per language, no critical exposure proposed as spared, no urgent action missing. A missed gate is reported as missed.
5. The engine ships only if it hides or clears no more exposures than 0.8.3 on the four corpora together.
6. If the engine changes after this reading, these corpora become development data and no longer give a final score.

## Limits known in advance

Annotators and adjudicator are AI agents and may share mistakes with the engine. **This is not a human validation.** The French texts cover about 11 incidents, and some texts describe the same one: they do not count as 21 independent cases. They are public pages, not letters to a person. Fictional notices are easier than real ones.
