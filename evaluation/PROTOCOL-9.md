# Protocol of the second 0.9 benchmark

[PROTOCOL-8](PROTOCOL-8.md) was opened, its errors were studied, and the engine changed. Its corpora are now development data. This protocol was committed before the frozen engine read any corpus below.

| Name         | Content                                                                    | Labels                                                | Role                   |
| ------------ | -------------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------- |
| `final-13fr` | 80 fictional French notices                                                | One AI annotator, who never saw the engine            | Score for French       |
| `final-13en` | 80 fictional notices, 76 English and 4 mixed                               | Same                                                  | Score for English      |
| `real-8`     | 18 real letters to individuals, filed with the California Attorney General | Two AI annotators, separately, then an AI adjudicator | **Main test**, English |

Annotators of `real-8` agreed on 193 of 221 labels. Of 28 letters collected, the first annotator set 10 aside before labelling: 7 with a blank instead of the data, 2 without their beginning, 1 that was not a notice. Both annotators and the adjudicator skipped the full second reading that their instructions asked for.

**There is no new real French text.** The sites that publish them were refused by the session's network or refuse automated reading. French is measured on fictional notices only.

## Rules

1. The engine is frozen by the commit that adds the two fictional corpora to the repository. Each corpus is read once by 0.8.3 (`6ddb1d8`) and once by the frozen engine, with and without the downloaded reader.
2. **Measures**, with sizes and 95% intervals: exposures not shown, critical ones apart, exposures suggested as spared, precision, recall, micro-F1 and macro-F1, per language, per category, false alerts, questions per notice, share of useless questions.
3. A critical item labelled exposed or possibly exposed counts as **missed** when it is absent, or shown as unknown without a question. This is stricter than in PROTOCOL-8 and applies to both versions.
   **Added before the freeze.** The frozen version never suggests "spared": what it reads as a denial becomes a neutral question. For it, "suggested as spared" is therefore 0 by design, and such an item is not counted as missed. How often it misreads an exposure as a denial is published separately. In 0.8.3 the same misreading was a suggestion and counts as missed.
4. **The plan is measured too**: urgent actions missing or useless, for someone who answers everything correctly, who answers "I do not know" everywhere, who answers nothing, and who makes simulated mistakes.
5. **Gates:** critical recall 99%, F1 95% overall and per language, no critical exposure suggested as spared, no urgent action missing. A missed gate is reported as missed.
6. The engine ships only if it hides or clears no more exposures than 0.8.3 on the three corpora together.
7. If the engine changes after this reading, these corpora become development data.

## Limits known in advance

Annotators and adjudicator are AI agents and may share mistakes with the engine. **This is not a human validation.** Eighteen letters from one American state do not represent real notices in general. Fictional notices are easier than real ones.
