# Protocol of the 0.7 benchmark

Written and committed before the sealed corpora were opened.

1. **Sealed corpora**, each written and labelled by a separate AI agent that never saw the code, the other corpora or the results. Fingerprints are in [SEALED](SEALED).
   - `final-7`: 200 fictional notices, French, English and mixed, 93 categories.
   - `adversarial-2`: 180 notices written to mislead: negation, contrasts, contradictions, tables, corrections.
   - `mfa-1`: 120 notices about sign-in secrets: codes, recovery codes, passkeys, tokens, keys.
   - `scam-2`: 100 scams and 100 genuine messages, half French, half English.
2. **Frozen before opening:** the scam reader as committed with this file; then the vocabulary, the rules, the local model and the thresholds of `lib/judge.ts`, in the commit that precedes the results.
3. **Compared on the same texts:** the rules alone and the local model, both followed by the questions of the application. Version 0.6 only knows 46 categories: it is compared on those only.
4. **Main measures:** micro-F1 and macro-F1 of category and status; exposed items proposed as excluded; recall on `mfa-1`; scams warned, and genuine messages warned by mistake.
5. **Also published:** results by language and category, confusion matrix, share of questions, accuracy of what is decided without a question, calibration, 95% intervals.
6. **Goals:** macro-F1 95%, recall on sign-in secrets 95%, scam recall 95% with its false alarms. A missed goal is reported as missed and the version stays a beta.
7. The engine is not tuned on these corpora before release. Once opened, they become development data.
8. `real-final` (35 public letters opened for 0.6) is measured again to follow progress. It is **no longer independent**, although it was not used for training.

Limits known in advance: the labels come from AI agents; fictional texts are easier than real ones; no real French notice is available.
