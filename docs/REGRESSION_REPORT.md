# Regression report

23 December 2026. Version 0.9.0-beta.1 against 0.8.3-beta.1: [benchmark](BENCHMARK_RESULTS.md). What got worse:

- With the precise reader, more questions: 1.3 per notice against 0.9, over half of them useless.
- Without it, an exposure invented in 6 of 54 notices that report none, against 4.

Nothing else measured is worse once critical unknowns are always asked. The older comparison of 0.8.1 with 0.8.0 follows. [Report of 0.8.0 against 0.7](history/REGRESSION_0.8.md).

## Older texts, with the precise reader

Some of these texts were used to find and fix the misses: they show what changed, not how good the engine is.

| Texts           | Micro-F1 before → now |
| --------------- | --------------------- |
| `final-7`       | 93.0 → 93.5           |
| `final-8`       | 91.1 → 93.0           |
| `adversarial-2` | 80.0 → 80.2           |
| `adversarial-3` | 77.0 → 78.2           |

On `adversarial-3`, one wrong "excluded" proposal has gone.

## Unseen texts

No loss with the precise reader. Without it, the 120 fictional notices lose half a point (67.9 → 67.3), without one more exposure hidden or excluded. [Benchmark](history/BENCHMARK_0.8.1.md).

## What must not come back

| Risk                                  | Automatic check                                                                 |
| ------------------------------------- | ------------------------------------------------------------------------------- |
| Opening animation or waves missing    | Browser checks `identity-*`: glyph groups, moving pixels, pause, reduced motion |
| Section link sends the person home    | `board-anchors`                                                                 |
| Passphrase cut short on a slow device | `passphrase`                                                                    |
| Case saved by 0.6 no longer opens     | `case.test.mjs`, a real 0.6 file                                                |
| Filter hides actions from the PDF     | `board-filters`                                                                 |
| Checked box lowers a level            | `dashboard.test.mjs`, `board-*`                                                 |
| Swapped negations, 30 sentences       | `audit.test.mjs`                                                                |
| Prevention speaks of exposure         | `audit.test.mjs`, `risk.test.mjs`, `board-prevention`                           |
| Text that freezes the page            | `analysis-away`, `audit.test.mjs`, `engine.test.mjs`                            |
| Suggested exclusion against the text  | `reader.test.mjs`, `open-question`                                              |
| Advice that blurs a denial            | `understand.test.mjs`                                                           |
| Date shown for a page nobody read     | `risk.test.mjs`                                                                 |
