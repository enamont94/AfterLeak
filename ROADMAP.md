# Roadmap

Evidence decides, not dates. Current state: [road to 1.0](docs/V1_READINESS.md), [score](docs/QUALITY_SCORE.md).

| Version          | Purpose                      | Main condition                                                                                                            |
| ---------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 0.8.0-beta.1     | Reliability. Done            | Fewer hidden exposures, no hasty "excluded", a page that never freezes                                                    |
| **0.8.3-beta.1** | Trusted remediation. Current | Independent AI audit, every cited page read, actions shown first. No new feature                                          |
| 0.8.2-beta.1     | Product value fixes          | Password advice always complete, missed data easy to add. New features are now frozen until ten people have been observed |
| **0.8.1-beta.1** | Evidence and trust           | Causes of every error, sources compared with their pages, a fairer test on real letters                                   |
| 0.9.0            | Public beta with people      | 20 to 50 testers, real phones, screen reader, one [professional review](docs/PROFESSIONAL_REVIEW.md), real French notices |
| 1.0.0            | Stable                       | The 14 conditions of the [road to 1.0](docs/V1_READINESS.md)                                                              |
| 1.1.0            | Reuse                        | The remediation framework below, once reviewed                                                                            |

**No new category, animation or feature before 0.9.** The 93 categories must first be read reliably.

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
