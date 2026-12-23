# Protocol of the 0.8 benchmark

Written and committed before the sealed corpora were opened.

1. **Sealed corpora**, each written and labelled by a separate AI agent that never saw the code, the other corpora or the results. Fingerprints are in [SEALED](SEALED).
   - `final-8`: 200 fictional notices (98 French, 90 English, 12 mixed), 811 labels.
   - `adversarial-3`: 120 notices written to mislead (56 French, 52 English, 12 mixed), 314 labels.
2. **Frozen before opening:** the vocabulary, the rules, the local model (unchanged since 0.7) and the policy of `lib/judge.ts`, in the commit that adds this file.
3. **Compared on the same texts:** version 0.7 (commit `ae9b531`) and version 0.8, each with the local reader and with the rules alone.
4. **Main measures**, because they are the errors that hurt people:
   - exposures neither shown nor asked about ("lost");
   - exposures proposed as spared;
   - critical recall: share of exposed critical items (list in `research/evaluate.mjs`) that are shown or asked about, and not proposed as spared.
5. **Also published:** micro-F1, macro-F1, precision, recall, questions per notice, accuracy of what is decided without a question, results by language, 95% intervals.
6. **Expected cost, stated in advance:** version 0.8 abstains instead of proposing "spared" when the text gives a reason to doubt. This lowers micro-F1 whenever the item was in fact spared.
7. **Goals:** macro-F1 95%, critical recall 99%, no exposed critical item proposed as spared. A missed goal is reported as missed and the version stays a beta.
8. The engine is not tuned on these corpora before release. Once opened, they become development data.

Limits known in advance: the labels come from AI agents, from the same family of models as the tool that helped write the code; fictional texts are easier than real ones; `final-8` holds fewer long letters than planned (about 12% above six sentences).
