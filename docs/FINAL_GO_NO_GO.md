# Decision: conditional go

23 December 2026, version 0.9.0-beta.1. It replaces the decision made for 0.8.3-beta.1.

| Question                                | Decision               |
| --------------------------------------- | ---------------------- |
| Put version 0.9.0 in the public beta?   | **Go**                 |
| Test with people?                       | **Go**, the priority   |
| Stable version 1.0, wide promotion?     | **No go**              |
| Let the engine decide without a person? | **No go**, permanently |

**Can it be recommended to a real victim, used alone?** Yes, with a condition: as a guided checklist, by someone who rereads the notice, answers the questions and ticks what is missing. It must not be presented as a reliable reader: it does not show about 1 exposure in 11. This is the judgment of the project and of an AI auditor, not of a professional.

**Can it be published as a stable version?** No. Ten of the [16 conditions](V1_READINESS.md) are not met and one is met in part. Most need people, phones or professionals.

**What this version taught us.** Forbidding dangerous phrases one by one failed twice. Removing the dangerous suggestion worked. Adding words to the vocabulary no longer finds more data on unseen texts.

**Pivot already made in part.** The engine never decides, nor even suggests, that data is safe; it asks. Go the whole way, to a checklist without automatic reading, if the test shows one of these:

- people confirm wrong proposals without reading them;
- the plan does no better than free web search or an official leaflet;
- the reader stays below 90% on real French notices labelled by people.

## Risks

- **Technical:** misread letters; a 40 MB download few may accept; an engine never tried on a phone.
- **Legal:** advice and letters unread by a lawyer; unclear terms behind the model's original training data.
- **Operational:** one maintainer; retraining needs time and skills; copycat sites.

Cost: no paid service, no purchase needed. The other answers of the [earlier review](history/GO_NO_GO.md) still hold.
