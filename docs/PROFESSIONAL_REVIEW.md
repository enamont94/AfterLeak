# Professional review questionnaires

**Status: pending. No professional has reviewed AfterLeak.** These forms are ready for volunteers independent of the project. Publish names only with written consent, and publish unfavorable answers too.

For each item: agree, disagree, or cannot tell; then evidence and severity (blocking, major, minor).

## Security officer (RSSI / CISO)

1. The [threat model](THREAT_MODEL.md) misses no realistic attack.
2. The Content Security Policy and network flows observed match [DATA_FLOW.md](DATA_FLOW.md).
3. The encryption choices in [CASE_STORAGE.md](CASE_STORAGE.md) suit the stated use.
4. Checking a password here is acceptable, given the warnings shown.
5. I would let my organization link to this tool after a breach. If not, what is missing?

## Data protection officer (DPO)

1. The privacy notice is accurate and understandable.
2. The provider notices appear before transmission and are specific enough.
3. The letters citing GDPR Articles 15, 17 and 34 are correct and proportionate.
4. The regulator complaint notes match current practice.
5. Nothing suggests that AfterLeak replaces the controller's duties or legal advice.

## Incident responder or victim support professional

Use five fictional notices of your own.

1. The first action is the right one in each case.
2. The [ranking of errors](CLASSIFICATION_SAFETY.md) matches your experience.
3. No action is harmful, useless or missing.
4. Levels and explanations are proportionate, neither alarming nor reassuring.
5. The tool handles fraudulent notices safely.
6. The official contacts are the right ones.

## Lawyer (privacy or consumer law)

1. The [letter templates](../lib/letters.ts) and [legal facts](../lib/law.ts) are correct for France, the European Union, the United Kingdom, the United States, Canada and Switzerland. One lawyer per country is needed.
2. The wording on compensation, complaints and deadlines is accurate and does not amount to individual legal advice.
3. The site's limits of liability and privacy notice are sufficient for a free tool published by an individual.
4. Reusing the Have I Been Pwned catalogue (CC BY 4.0) with the credit shown is compliant.
5. Distributing a model derived from one trained on XNLI and MultiNLI is compatible with those datasets' terms ([details](ENGINE_V4_ARCHITECTURE.md#licence-caution)).

## Review pack

Send the reviewer this page, the [safety policy](CLASSIFICATION_SAFETY.md), the [benchmark](BENCHMARK_RESULTS.md) and its critical errors, the [sample plan](media/plan-en.pdf), and the questionnaire for their field. Expect about two hours per person.

One blocking answer stops version 1.0 until it is resolved and rechecked.
