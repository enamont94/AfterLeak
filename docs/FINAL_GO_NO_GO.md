# Decision: conditional go

23 December 2026, version 0.8.3-beta.1. It replaces the decision made for 0.8.1-beta.1.

| Question                                | Decision               |
| --------------------------------------- | ---------------------- |
| Put version 0.8.3 in the public beta?   | **Go**                 |
| Test with people?                       | **Go**, the priority   |
| Stable version 1.0, wide promotion?     | **No go**              |
| Let the engine decide without a person? | **No go**, permanently |

**Can it be recommended to a real victim, used alone?** Yes, with a condition: as a guided checklist, by someone who rereads the notice, answers the questions and ticks what is missing. It must not be presented as a reliable reader: it still misses about 3 exposures in 100 on test notices and 6 in 100 on varied plain sentences. This is the judgment of the project and of an AI auditor, not of a professional.

**Can it be published as a stable version?** No. Nine of the [14 conditions](V1_READINESS.md) are not met. Most need people, phones or professionals.

**What this version taught us.** A sealed test of 98 texts let through a serious defect that an auditor found with one plain sentence. Scores alone cannot prove safety.

**Pivot already made in part.** The engine no longer decides that data is safe; it asks. Go the whole way, to a checklist without automatic reading, if the test shows one of these:

- people confirm wrong proposals without reading them;
- the plan does no better than free web search or an official leaflet;
- the reader stays below 90% on real French notices labelled by people.

## Risks

- **Technical:** misread letters; a 40 MB download few may accept; an engine never tried on a phone.
- **Legal:** advice and letters unread by a lawyer; unclear terms behind the model's original training data.
- **Operational:** one maintainer; retraining needs time and skills; copycat sites.

Cost: no paid service, no purchase needed. The other answers of the [earlier review](history/GO_NO_GO.md) still hold.
