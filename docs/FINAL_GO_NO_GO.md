# Decision: conditional go

23 December 2026, version 0.8.1-beta.1. It replaces the decision made for 0.8.0-beta.1.

| Question                                | Decision               |
| --------------------------------------- | ---------------------- |
| Put version 0.8.1 in the public beta?   | **Go**                 |
| Pilot with people?                      | **Go**, the priority   |
| Stable version 1.0, wide promotion?     | **No go**              |
| Let the engine decide without a person? | **No go**, permanently |

**Why go.** On 189 unseen texts it hides slightly fewer exposures than 0.8.0 (63 instead of 66 of 808) and never suggests a wrong exclusion. Its advice was compared with the official pages that could be read.

**Why conditional.** The goals are missed ([benchmark](BENCHMARK_RESULTS.md)): 67.1% on real letters, 93.8% of critical exposures shown. No person has tested the product, and no professional has read its advice.

**Did the engine become more reliable?** Barely: +0.7 points on real letters. What improved most is our knowledge of it. Two other approaches were tried and rejected ([comparison](MODEL_COMPARISON.md)). Word lists raise the scores on known texts and almost nothing else. Real notices labelled by people are the next lever.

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
