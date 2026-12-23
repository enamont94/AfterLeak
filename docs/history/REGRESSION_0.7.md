# Regression report of version 0.7 (superseded)

23 December 2026, version 0.7.0-beta.1 against 0.6.0-beta.1.

## Older texts, rules alone

Every notice whose answer changed was compared with its label, after the negation fixes and against the commit before them.

| Texts                                                      | Answers corrected | Answers broken |
| ---------------------------------------------------------- | ----------------: | -------------: |
| `development-9`, `final-6`, `validation-1`                 |                 7 |              0 |
| `adversarial-1`, `development-7`, `development-8`          |                12 |              0 |
| First and second real letters, `development-10`, `final-5` |                 1 |              3 |

The three broken answers come from one sentence ("If that was not the case, its author may know…"): "possible" became "unknown". The person is asked in both cases.

## Behaviour changed on purpose

| Before                                               | Now                       | Why                                |
| ---------------------------------------------------- | ------------------------- | ---------------------------------- |
| Two-factor advice added to "set it up again"         | One action                | Duplicate                          |
| US credit freeze only after an incident              | Also in a prevention plan | The FTC offers it to anyone        |
| Card and code in a suspicious message: "are exposed" | "Ask your bank whether…"  | A scam must not get a card blocked |
| Sign out unknown devices                             | Sign out every device     | Copied access looks like your own  |
| Scam reporting address follows the language          | Follows the country       | French speakers live elsewhere too |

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
| Text that freezes the page            | `audit.test.mjs`, `engine.test.mjs`                                             |
