# AfterLeak · Release assessment · 22 December 2026

**Public beta. Initial 39/100 under the evidence rubric, revised 81/100.** This internal engineering assessment uses the requested weights. It supersedes the earlier informal estimate. It is not a certification or a statistical probability. Each row is a judgment against verified evidence. The first column scores what could be shown at the [baseline](INITIAL_AUDIT.md).

| Area | Max | Initial | Revised | Evidence and withheld credit |
| --- | ---: | ---: | ---: | --- |
| Detection | 20 | 5 | 15 | [41 categories](../taxonomy.ts), [five statuses](../engine.ts), explanations and corrections. [Second blind F1](BLIND2.md) below target. |
| Recommendations | 15 | 5 | 13 | [17 source-linked actions](RECOMMENDATION_SOURCES.md), [combination rules](RISK_METHODOLOGY.md), five horizons. No external professional review. |
| Security and privacy | 15 | 8 | 13 | [Local state and cache controls](SECURITY_ARCHITECTURE.md), [threat model](THREAT_MODEL.md), draft, print and network checks. No independent security audit. |
| Tests and reliability | 15 | 4 | 12 | [45 tests and browser evidence](TEST_STRATEGY.md), two frozen synthetic evaluations. Cross-browser and field data missing. |
| UX | 10 | 6 | 8 | [Screens](media/home-1280.png), corrections, context, fallback, progress. Timed comprehension unverified. |
| Exports | 5 | 2 | 4 | [French](media/plan-fr.pdf) and [English](media/plan-en.pdf) samples. Native printing and mail depend on clients. |
| Accessibility and performance | 5 | 1 | 3 | [Browser checks and Lighthouse](ACCESSIBILITY.md). Missing screen reader and field INP, SEO below goal. |
| Architecture | 5 | 3 | 4 | [Separated modules](../README.md), no analysis backend. Older rules and compatibility tests remain. |
| Open source | 5 | 2 | 5 | [Bilingual guide](../README.fr.md), MIT, templates, [contribution policy](../CONTRIBUTING.md) and release notes. |
| Operations | 5 | 3 | 4 | [Pinned CI](../.github/workflows/ci.yml), static deployment, offline update checks. Hosted CI result must be verified for each SHA. |

## Blockers and status

- AL01 and AL02 improved. [Counter-review](COUNTER_REVIEW.md) issues addressed. AL03 remains P1 for stable release. Replays after tuning cannot validate unseen inputs.
- AL04 implemented through browser print. AL05 deployment checks and AL06 assistive technology coverage remain partial. AL07 documentation delivered.
- AL08 remains P1. No independent human pilot has been completed. No timed comprehension claim is permitted.
- No P0 identified in the checks performed. The 95 threshold remains blocked. [Next steps](ROADMAP.md).

Proposed milestone v0.2.0-beta.1, subject to maintainer review. [Launch materials](LAUNCH.md).
