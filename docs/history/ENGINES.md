# How the engines work

The same input always gives the same output. Risk and remediation are plain rules.

## Exposure engine 4

See [its architecture](../ENGINE_V4_ARCHITECTURE.md), [safety policy](../CLASSIFICATION_SAFETY.md) and [comparison with the alternatives](ENGINE_COMPARISON.md).

## Rules 3.5, used without the precise reader

Frozen: no new pattern is added to decide statuses.

1. **Normalization** — case, accents, line wrapping, dotted leaders, delimited tables and single-letter typing errors.
2. **Detection** — 46 categories in seven groups (`taxonomy.ts`). The longest phrase wins, so "email address" is not a postal address.
3. **Clauses** — sentences are split where a new claim begins, not inside ordinary lists.
4. **Negation and context** — false-claim frames, double negations, "only", unfinished investigations, advice, and data the message asks for.
5. **Time and incidents** — a stated correction replaces the earlier claim. Separate incidents are resolved separately; exposure in any of them counts.
6. **Misuse is not exposure** — "no evidence of misuse" or "not readable" says nothing about whether data was taken.
7. **Abstention** — an exclusion resting on a twisted sentence becomes "unknown". Telling people that exposed data is safe is the worst error.

| Status                      | Meaning                                                              |
| --------------------------- | -------------------------------------------------------------------- |
| `CONFIRMED_EXPOSURE`        | The source says the data was exposed. AfterLeak has not verified it. |
| `POSSIBLE_EXPOSURE`         | The source suspects it or does not rule it out.                      |
| `EXPLICITLY_EXCLUDED`       | The source says the data was spared.                                 |
| `UNKNOWN`                   | Mentioned without a claim.                                           |
| `CONTRADICTORY_INFORMATION` | The source makes incompatible claims.                                |

Each finding carries its category, status, passage, rule identifier (`AL3-<rule>-<category>`), date when one is attached, qualitative confidence and explanation. Everything can be corrected on the review screen. Excluded and low-confidence items show their sentence straight away.

Measured accuracy: [BENCHMARK_V4.md](BENCHMARK_V4.md).

## Risk engine 3.1

Risks covered: identity theft, bank fraud, card fraud, account takeover, credential stuffing, phishing, smishing, vishing, SIM swap, administrative fraud, social engineering, extortion and privacy harm, plus any fraud the person reports or data they gave to a scammer.

Levels are Information, Caution, Moderate, High and Priority. They order the work. They are editorial judgments, **not probabilities**, and no percentage is shown. A single category or a combination sets the level (for example phone and IBAN raise the fake bank adviser risk). A possible exposure counts one step lower than a reported one. The overall level is the highest risk, never a sum.

Each risk states why it exists, which data triggers it, what makes it worse, what is unknown and which actions reduce it.

## Remediation catalogue 3.1

Each action has a stable identifier, conditions, steps, reason, completion check, limits, jurisdiction, official source and the date it was checked. Time frames: immediately, 24 hours, 7, 30 and 90 days, ongoing. They are guidelines chosen by the project unless the source sets a legal deadline.

An action appears only when its conditions and the country match. Examples: card replacement is firm when number and code are both exposed; the FICOBA account search appears only after suspicious activity, because the tax authority does not advise it otherwise.

To propose a change, use the [guidance issue form](https://github.com/enamont94/AfterLeak/issues/new/choose) and cite an official page.
