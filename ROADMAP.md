# Roadmap

Evidence decides, not dates. Current state: [road to 1.0](docs/V1_READINESS.md), [score](docs/QUALITY_SCORECARD.md).

| Version          | Purpose                                                               | Main condition                                                                                                           |
| ---------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 0.8.0 to 0.8.3   | Reliability, evidence, trusted advice. Done                           | —                                                                                                                        |
| **0.9.0-beta.1** | Never suggests "spared", better reading without the download. Current | Audit veto lifted for the beta                                                                                           |
| 0.9.x            | Beta with people                                                      | Ten people or more, real phones, screen reader, one [professional review](docs/HUMAN_VALIDATION.md), real French letters |
| 1.0.0            | Stable                                                                | The 16 conditions of the [road to 1.0](docs/V1_READINESS.md)                                                             |
| 1.1.0            | Reuse                                                                 | The remediation framework below, once reviewed                                                                           |

**No new category, animation or feature before the test with people.** Next steps: [road to 95](docs/ROAD_TO_95.md).

## Considered next, not started

| Idea                                                   | Condition                                                                                                                                           |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reading screenshots and scans on the device            | Testers ask for it; size and accuracy measured first                                                                                                |
| Several incidents in one case                          | Testers have more than one                                                                                                                          |
| Learned detection of data names, instead of word lists | Real notices labelled by people, to train and test it. Word lists have reached their limit ([benchmark](docs/BENCHMARK_RESULTS.md#what-we-learned)) |
| Email search inside the app                            | A free service whose terms allow it, without a server that sees the address. None today ([registry](docs/API_REGISTRY.md))                          |

## Remediation framework (planned for 1.1)

The most reusable part of AfterLeak is its list of actions. The plan: publish it on its own, versioned, with a stable identifier such as `ARF-FIN-001`, the data and threats concerned, conditions, official source, country, date checked and history. The actions already hold most of these fields in `remediation.ts`. Publishing advice that no professional has read would spread its mistakes, so the review comes first.

## Decision point after the pilot

If tailored plans do not beat an official leaflet, or people confirm without reading, remove automatic reading and keep the checklist, letters and case file.

Not planned: accounts, server storage, a general chatbot, payments, a native app.

Known issues: [remaining defects](docs/REMAINING_DEFECTS.md), [technical debt](docs/history/TECHNICAL_DEBT.md).
