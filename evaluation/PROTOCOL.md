# Protocol of the engine 4 benchmark

Written and committed **before** the final corpora were opened.

1. **Frozen:** the code, the model in `public/reader/` and the thresholds of `lib/judge.ts`, as committed with this file. Rules 3.5 are the ones of commit `873cf9f`.
2. **Final corpora**, opened once, after this commit. Their fingerprints were committed earlier in [SEALED](SEALED).
   - `final-6`: 200 fictional notices, French and English.
   - `adversarial-1`: 120 notices written to mislead.
   - `real-2` and `real-4`: 35 real letters published by the California Attorney General. English only. Their text is not redistributed; the page addresses are listed in `REAL_SOURCES.tsv`.
3. **Engines compared on the same texts:** A, rules 3.5; B, the same rules after separating report from advice; C, the local model after the same separation. E is the application's behaviour: B or C, plus questions to the person. D, zero-shot entailment, was eliminated on `validation-1`.
4. **Main measures:** micro-F1 of category and status, exposures proposed as excluded, questions per notice, accuracy of what is decided without a question. Goal: micro-F1 of at least 95%.
5. **Secondary measures**, defined after seeing `real-1` and before opening the final corpora: _decision F1_ treats "no claim" and "not reported" alike, since both leave the plan unchanged; _exposure F1_ only asks whether an item is reported or possible.
6. **Intervals:** bootstrap over whole notices, 1,000 draws, fixed seed.
7. **Agreement:** a second annotator labelled `final-6` without seeing the first labels. Their agreement bounds what can be expected from an engine.
8. Whatever the results, they are published and the engine is not tuned on these corpora before release. Once opened, they are development data.

Limits known in advance: all labels come from AI agents, not from people; the author of `validation-1` had seen general sentences about error causes from the mission statement; the development letters and the final real letters come from the same source and often from the same law firms.
