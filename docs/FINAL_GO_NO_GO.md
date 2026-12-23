# Decision: conditional go

23 December 2026, version 0.7.0-beta.1. It replaces the decision made for 0.6.0-beta.1.

| Question                                | Decision               |
| --------------------------------------- | ---------------------- |
| Put version 0.7 in the public beta?     | **Go**                 |
| Pilot with people?                      | **Go**, the priority   |
| Stable version 1.0, wide promotion?     | **No go**              |
| Let the engine decide without a person? | **No go**, permanently |

**Why go.** It fixes a defect that sent people out of their plan, warns of 91 scams in 100 instead of 32, tells 93 types of data apart instead of 46, and explains the plan in one dashboard. No sealed corpus shows a loss against 0.6.0.

**Why conditional.** The 95% goal is missed on every corpus ([benchmark](BENCHMARK_REPORT.md)), and one automatic answer in four is wrong on real letters. No person has tested the product, and no professional has read its advice.

**Did the engine improve?** Slightly on reading (0.6 to 5 points, inside the margins). A retrained model brought nothing and was rejected. More synthetic texts will not close the gap: real notices might.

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
