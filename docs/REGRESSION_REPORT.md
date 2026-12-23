# Regression report

23 December 2026, version 0.8.0-beta.1 against 0.7.0-beta.1. [Report of 0.7 against 0.6](history/REGRESSION_0.7.md).

## Older texts, with the precise reader

These texts were used to find and fix the misses: they show what changed, not how good the engine is.

| Texts           | Micro-F1 before → now | Hidden exposures | Wrong "excluded" proposals |
| --------------- | --------------------- | ---------------- | -------------------------- |
| `final-7`       | 91.8 → 93.0           | 43 → 2           | 1 → 0                      |
| `adversarial-2` | 84.4 → 80.0           | 11 → 2           | 7 → 0                      |
| `mfa-1`         | 90.2 → 90.5           | 12 → 0           | 0 → 0                      |

## Behaviour changed on purpose

| Before                                       | Now                                               | Why                                    |
| -------------------------------------------- | ------------------------------------------------- | -------------------------------------- |
| A doubtful denial was proposed as "excluded" | A question without a suggestion                   | A hurried "yes" would hide an exposure |
| Unknown words were dropped                   | Listed on the review screen                       | Silence looks like safety              |
| The next screen opened at once               | It opens when the reading ends, usually unnoticed | Reading happens in the background      |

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
