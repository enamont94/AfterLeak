# Roadmap

Evidence decides, not dates. Scores refer to the [maturity grid](docs/QUALITY_SCORE.md).

| Version      | Main condition                                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------------------------------- |
| 0.7.0-beta.1 | Current. Still a beta: [score](docs/QUALITY_SCORE.md) of 70, 95% goals missed                                        |
| 0.8.0        | [Pilot with 20 people](docs/USER_VALIDATION.md), one [professional review](docs/PROFESSIONAL_REVIEW.md), real phones |
| 0.9.0        | Real French and English notices labelled by people; independent security review                                      |
| 1.0.0        | Every condition of the [road to 1.0](docs/V1_READINESS.md)                                                           |

**No new engine work before real notices.** Retraining on invented texts no longer helps ([proof](docs/BENCHMARK_REPORT.md#a-retrained-model-rejected)).

**Decision point after the pilot.** If tailored plans do not beat an official leaflet, or people confirm without reading, remove automatic reading and keep the checklist, letters and case file.

Not planned: accounts, server storage, email search, language models that write advice, payments.

Known issues: [remaining defects](docs/REMAINING_DEFECTS.md), [technical debt](docs/history/TECHNICAL_DEBT.md).
