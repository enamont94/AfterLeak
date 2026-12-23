# Classification safety

What AfterLeak may conclude on its own, what it must ask, and why. The code is in `lib/judge.ts`; `tests/reader.test.mjs` enforces the rules below.

## Cost of each error

| Rank | Error                          | What happens to the person                | Policy                                                   |
| ---: | ------------------------------ | ----------------------------------------- | -------------------------------------------------------- |
|    1 | Exposed data shown as excluded | They skip a needed action and feel safe   | Never automatic: every exclusion is a question           |
|    2 | Exposed data not shown at all  | They skip a needed action without knowing | Broad detection; an unread mention becomes a question    |
|    3 | Dangerous advice               | Direct harm                               | Fixed, sourced catalogue; no generated advice            |
|    4 | Advice that does not fit       | Wasted effort, less trust                 | Conditions, country, limits on each action               |
|    5 | Data wrongly assumed exposed   | Extra precautions                         | Accepted when the text leans that way; can be corrected  |
|    6 | Too many questions             | The person gives up                       | Data named only in the advice pages is listed, not asked |

Ranks are a judgment of the project, not a measurement. They need review by an incident response professional.

## Rules

1. **An exclusion always needs the person's agreement**, whatever the engine's confidence. The sentence is shown with the question.
2. **An exclusion is not even suggested when the text gives a reason to doubt**: the rules read the opposite, the reader is below 90%, the sentence is a question, a correction or a retraction, or no word in it denies anything, or two denials cancel each other, or the text names an exception, a doubt, a part of the customers only, or an earlier belief since corrected (`lib/cleared.ts`). The person is then asked what the sentence says, without a suggestion.
3. **Every result quotes the notice.** Without a quote, nothing is concluded.
4. **An unanswered question never counts as "excluded".** If the text leans towards exposure it counts as "possible"; otherwise as "unknown", and the plan suggests asking the organization.
5. **A contradiction is always a question** and counts as "possible" until settled.
6. **The language model asks when it is unsure**: when "reported" and "possible" together get less than 80% of its score, or when it hesitates to discard a mention (below 90%).
7. **Without the language model, the rules ask more**: every exclusion, every "unknown" and every low-confidence result.
8. **Data named only in advice** (credit bureaus, regulators, enrolment steps) is listed apart, with its sentence. It is not said to be safe.
9. **Words that look like data but are not recognized are listed**, so that the person can add them.
10. **Advice does not count as a claim.** When a sentence reports or denies something about an item, advice, questions and corrected statements about it are left out ([roles](DOCUMENT_UNDERSTANDING.md)).
11. **Critical data named outside advice is never left as "unknown" in silence**: it always becomes a question.
12. **"I do not know" leads somewhere.** Each critical item left in doubt brings its harmless precautions.
13. **Silence proves nothing.** Data absent from the letter is never described as spared.

The scores of the model are not probabilities that a claim is true. They only decide whether to ask.

## What this does not solve

- "No automatic false exclusion" holds **by construction**, because no exclusion is automatic. A person can still confirm a wrong proposal. The benchmark therefore also counts wrong exclusions _proposed_.
- People may click "Yes" without reading. Only a [test with people](HUMAN_VALIDATION.md) can tell how often.
- A mistaken "reported" or "possible" is accepted without a question when the engine is confident.

Measured rates: [BENCHMARK_RESULTS.md](BENCHMARK_RESULTS.md).
