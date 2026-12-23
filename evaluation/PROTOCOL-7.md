# Protocol of the 0.8.1 benchmark

Written and committed before the sealed corpora were opened by anyone who works on the engine.

## Corpora

| Name        | Content                                                                               | Labels                        | Role                                   |
| ----------- | ------------------------------------------------------------------------------------- | ----------------------------- | -------------------------------------- |
| `real-5`    | 61 real letters to individuals, filed with the California Attorney General (English)  | Two AI annotators, separately | **Main test**                          |
| `real-fr-2` | 8 pages published by French-speaking organizations hit by a breach                    | Two AI annotators, separately | Main test, too small to conclude alone |
| `final-9`   | 120 fictional notices, 66 French, 48 English, 6 mixed; a third are long announcements | One AI annotator              | Guard against regressions              |

- **Drawing of `real-5`.** 350 incidents never used before, from seven pages of the public list. A fixed random order (seed 81) gave the first 206. Files whose list of data is an empty mail-merge field were dropped, by a script for the last 150 and by the annotator otherwise. The annotators went through the rest in file order.
- **Letters to individuals and public announcements are never mixed** in one score.
- **The texts of real notices are not redistributed.** Links and labels are, after the test.
- **Nobody working on the engine has read these texts.** Search engines gave short summaries of some French pages while looking for sources. They were not used to change the engine.

## Rules

1. Development uses opened texts only: `final-7`, `final-8`, `adversarial-2`, `adversarial-3`, `mfa-1`, `real-1` to `real-4`, `real-fr-1`.
2. The engine is frozen by a commit, then each sealed corpus is read once by version 0.8 (`b805b42`) and by the frozen engine, with the precise reader and with the rules alone.
3. **The first annotator is the reference.** Scores against the second annotator and the agreement between both are published as well.
4. **Main measures:** exposures not shown, exposures proposed as excluded, critical recall, micro-F1 and macro-F1, questions per notice, share of useless questions, with 95% intervals.
5. **Gates:** critical recall 99%, macro-F1 95% on real texts, no critical exposure proposed as excluded, a quote for every conclusion, no significant regression against 0.8. A missed gate is reported as missed.
6. The new engine ships only if it does not hide or clear more exposures than 0.8 on the sealed texts taken together.
7. No change to the engine between the opening and the release, except to go back to 0.8. Opened corpora become development data.

## Limits known in advance

AI annotators can share the same mistakes, between them and with the engine. **This is not a human validation.** The protocol for two human annotators is in [BENCHMARK_PROTOCOL.md](../docs/BENCHMARK_PROTOCOL.md). `final-9` was ordered with long announcements on purpose, because real texts showed that weakness.
