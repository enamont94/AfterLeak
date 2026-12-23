# Who does what

The 0.9 cycle used an orchestrator and separate AI agents. Some roles were held by the orchestrator itself, one after the other: they are marked. **No role was held by a person.**

| Role                         | Held by                                           | Delivered                                                                   | Next task                                                      |
| ---------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Architect                    | Orchestrator                                      | [Architecture](ENGINE_V4_ARCHITECTURE.md): learned table, trap list removed | Learned detection of data names, after real labels             |
| Detection engine             | Orchestrator                                      | Engine frozen at `ac7ef59`                                                  | R20, R30                                                       |
| Benchmark                    | Separate agents: writers, annotators, adjudicator | Protocols 8 and 9, 383 sealed notices                                       | New sealed set for the next version; every opened set is spent |
| Security and privacy         | Separate agent, then orchestrator                 | [Threats and risk register](THREAT_MODEL.md)                                | Review after the next change to files or storage               |
| Remediation                  | Separate agent, then orchestrator                 | [Advice 4.6.0, sources](SOURCE_VALIDATION.md)                               | Sources of `pin` and `question`                                |
| Experience and accessibility | Separate agent, then orchestrator                 | Corrections, [accessibility](ACCESSIBILITY.md)                              | After the user test                                            |
| Tests                        | Orchestrator                                      | 183 unit tests, 52 browser checks                                           | R31                                                            |
| Adversarial auditor          | Separate agent, never wrote code                  | Three rounds; veto lifted for the beta, kept for 1.0                        | New round before any stable version                            |
| Performance                  | Orchestrator                                      | Interaction, first display                                                  | Real phones                                                    |
| Release and documentation    | Orchestrator                                      | [Checklist](RELEASE_CHECKLIST.md), [operations](OPERATIONS.md)              | —                                                              |

Rules kept: writers and annotators did not see the engine; the engine side did not open sealed texts before the freeze; the auditor did not correct anything.
