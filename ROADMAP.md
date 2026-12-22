# AfterLeak roadmap

The public site is a beta. These are acceptance criteria for future releases. Dates and scores depend on observed results.

| Milestone | Evidence needed before promotion |
| --- | --- |
| Contextual beta | Reproduce the bilingual examples, check uncertain and excluded data, review official guidance, inspect PDF and email previews with fictional input. |
| Candidate for broader testing | Publish the held-out results, including errors by category and language. Open issues for unsupported contexts, run offline and keyboard tests, check the deployed build and rollback path. |
| Stable release review | Resolve all P0/P1 findings. Complete independent [user validation](docs/USER_VALIDATION.md), accessibility review, privacy verification and source checks. Record residual risks in release notes. |
| Maintenance | Recheck official links and advice after changes, review dependency alerts, expand independent evaluation cases, and keep both languages aligned. |

## Release proposal

Proposed identifier **v0.2.0-beta.1**, subject to maintainer approval. Keep the current version until the candidate is verified. Record the candidate commit, checks, known issues and user-facing differences in [CHANGELOG.md](CHANGELOG.md). Confirm all documented links and the public build. If the deployment regresses, restore the previous verified deployment, check the service worker update with returning and new visitors and record the incident.

A pilot announcement can invite feedback. Claims of verified detection accuracy, independent validation or certification require separate evidence. See [the launch kit](docs/LAUNCH.md).
