# Decision: conditional go

22 December 2026, version 0.6.0-beta.1. It replaces the decision made for 0.5.0-beta.1.

| Question                                | Decision               |
| --------------------------------------- | ---------------------- |
| Put engine 4 in the public beta?        | **Go**                 |
| Pilot with people?                      | **Go**, the priority   |
| Stable version 1.0, wide promotion?     | **No go**              |
| Let the engine decide without a person? | **No go**, permanently |

**Why go.** On three sealed corpora, the new reader reads far better than version 0.5.0-beta.1: 94.99% against 76.48% on fictional notices, 78.34% against 37.79% on real letters. It stays on the device and is optional.

**Why conditional.** The 95% goal is missed everywhere, and one automatic answer in four is wrong on real letters. No person has tested the product, and no professional has read its advice.

**Is the hybrid engine really superior?** Yes on every corpus. One exception: on misleading texts it proposes as many wrong exclusions as the rules.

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
