# Decision: conditional go

23 December 2026, version 0.8.0-beta.1. It replaces the decision made for 0.7.0-beta.1.

| Question                                | Decision               |
| --------------------------------------- | ---------------------- |
| Put version 0.8 in the public beta?     | **Go**                 |
| Pilot with people?                      | **Go**, the priority   |
| Stable version 1.0, wide promotion?     | **No go**              |
| Let the engine decide without a person? | **No go**, permanently |

**Why go.** It makes fewer of the errors that hurt people: 39 hidden exposures instead of 53 of 869, 1 wrong "excluded" proposal instead of 5, and a page that no longer freezes.

**Why conditional.** The goals are missed ([benchmark](BENCHMARK_REPORT.md)), and one automatic answer in four is wrong on real letters. The first eight real French texts reach 51%. No person has tested the product, and no professional has read its advice.

**Did the engine improve?** On safety, yes. On overall accuracy, no: 87.2% against 89.1% on the same unseen texts, because it asks more open questions. New word lists cut the misses on known texts from 66 to 5, but only by a quarter on unseen ones. This approach is reaching its limit: real notices, then learned detection of data names, are the next lever.

**Pivot already made in part.** The engine no longer decides that data is safe; it asks. Go the whole way, to a checklist without automatic reading, if the pilot shows one of these:

- people confirm wrong proposals without reading them;
- the plan does no better than an official leaflet;
- the reader stays below 90% on real French notices labelled by people.

## Conditions to lift

See [V1_READINESS.md](V1_READINESS.md). The first ones need people, not code.

## Risks

- **Technical:** misread letters; a 40 MB download few may accept; an engine never tried on a phone.
- **Legal:** advice and letters unread by a lawyer; unclear terms behind the model's original training data.
- **Operational:** one maintainer; retraining needs time and skills; copycat sites.

Cost: no paid service, no purchase needed. The other answers of the [earlier review](history/GO_NO_GO.md) still hold.
