# Product audit

22 December 2026. Judgments below are the project's own analysis. **No user has been interviewed or observed.**

## The problem is real

- In France, 45% of people said they had been told of a leak of their data in 2026, up from 30% in 2025, according to the third Cybermalveillance.gouv.fr barometer.
- Google removed its Dark Web Report because, in its words, it did not provide helpful next steps ([Google](https://support.google.com/websearch/answer/16767242)). Detection without guidance is not enough.
- Notices are long, legal and often unclear about what was spared.

## Five questions

| Question                    | Before                | 0.5.0                                                                                          |
| --------------------------- | --------------------- | ---------------------------------------------------------------------------------------------- |
| Is my data in a known leak? | No answer             | Links to official email searches; company search in the public catalogue. No own email search. |
| Which data?                 | Yes, from pasted text | Text, TXT, PDF, EML, catalogue or manual choice                                                |
| What risks?                 | One line each         | Explained, with triggers and unknowns                                                          |
| What now?                   | Yes                   | Yes, with steps, limits, jurisdiction and letters                                              |
| How do I follow up?         | Lost on reload        | Encrypted case, notes, history                                                                 |

## Decisions on scope

| Candidate                                                    | Decision  | Reason                                                                        |
| ------------------------------------------------------------ | --------- | ----------------------------------------------------------------------------- |
| Email search in the app                                      | Rejected  | Paid key, a server seeing addresses, and two free services already do it well |
| Language model                                               | Rejected  | Privacy, reproducibility, cost                                                |
| Live alert feeds from authorities                            | Rejected  | They target administrators, not victims                                       |
| Calendar or push reminders                                   | Postponed | Needs either a server or a file format to maintain; no evidence of demand     |
| Interactive category gallery, typing effect, language screen | Removed   | Slowed the path without helping a decision                                    |
| Moving background                                            | Kept      | Part of the identity; pauses, and stops with reduced motion                   |

## Where it can fail

1. **A checklist may be enough.** Official leaflets fit on one page. AfterLeak must prove that a tailored plan beats them.
2. **One-time use.** People need it a few times a year and will not remember it.
3. **Trust.** Asking an unknown site to read a breach notice resembles a scam. Open code helps experts, not most victims.
4. **Accuracy.** Real letters are still often misread ([figures](BENCHMARK_V4.md)), so AfterLeak asks.
5. **Maintenance.** Advice ages. One maintainer must recheck every source.
