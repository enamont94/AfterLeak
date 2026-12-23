# How the engine is measured

This page is the permanent method. Each release adds a dated protocol in [evaluation/](../evaluation), committed before its corpora are opened. The latest is [PROTOCOL-9](../evaluation/PROTOCOL-9.md).

## Three kinds of corpora

| Kind        | May be read while building      | Used for                                    |
| ----------- | ------------------------------- | ------------------------------------------- |
| Development | Yes                             | Finding causes, writing rules, training     |
| Validation  | Scores and errors, not training | Choosing between versions                   |
| Final       | **No**                          | One measurement, after the engine is frozen |

A final corpus that has been opened becomes development data. It is never called independent again.

## Steps

1. Collect or write the texts. Whoever does it sees neither the code nor earlier results.
2. Label them twice, separately.
3. Commit the SHA-256 fingerprints in [SEALED](../evaluation/SEALED) and the protocol: corpora, measures, decision rules.
4. Freeze the engine with a commit.
5. Run the previous and the new version once each on the same texts.
6. Publish every result, then open the texts and study the errors.

## Real texts

| Source                                                                                           | Why it can be used                            | What we publish                  | Limits                                                  |
| ------------------------------------------------------------------------------------------------ | --------------------------------------------- | -------------------------------- | ------------------------------------------------------- |
| Letters filed with the [California Attorney General](https://oag.ca.gov/privacy/databreach/list) | The state publishes them for anyone to read   | Link and labels, never the text  | American, in English, often templates with blank fields |
| Announcements of organizations in France, Quebec, Luxembourg and Switzerland                     | Published by the organization on its own site | Link and labels, never the text  | Addressed to the press, not to one person. Few          |
| Letters given by volunteers                                                                      | Written consent, anonymized with them         | Nothing without a second consent | **None collected yet**                                  |

Never used: leaked files, criminal forums, paid databases, sites that refuse automated reading. An announcement and a personal letter do not read alike, so their scores are kept apart.

## Labels

Each category of data named in a text gets one status, as an attentive reader would settle it after the whole text.

| Code | Meaning                                                     |
| ---- | ----------------------------------------------------------- |
| C    | The text says that it was exposed                           |
| P    | It may have been, or was for some readers only              |
| X    | The text says that it was not                               |
| U    | Named without a claim: advice, request, unanswered question |
| D    | The text contradicts itself and settles nothing             |

Settled borderline cases: [convention-3](../evaluation/convention-3.psv).

## Measures

- **Dangerous errors first:** exposures not shown, exposures proposed as excluded, and both on critical data (passwords, sign-in secrets, bank, card, identity, health, biometrics).
- Precision, recall, micro-F1 and macro-F1 over category and status; exact statuses; confusion matrix; by language and by category.
- **Cost for the person:** questions per notice, and share of useless ones, that is on data that the text does not mention or does not claim anything about.
- 95% intervals by resampling whole notices, because items of one letter are not independent.

```sh
node research/dump.mjs data.json corpus.psv
node research/predict.mjs public/reader data.json predictions.json
node research/evaluate.mjs data.json predictions.json   # or: rules
```

## Human double annotation: ready, not done

So far **every label comes from AI annotators**. Two of them agreeing is not a human validation: they can share a mistake. This is what people should do.

1. **Who:** two people who read breach notices at work or studied the subject, plus a third to settle. None has worked on the engine. Their names or roles are published only if they agree.
2. **What:** the 42 letters and 21 announcements of `real-7`, `real-8` and `real-fr-3`, then volunteers' French letters. About 15 minutes for a long letter.
3. **Training:** the convention, then 10 opened texts corrected together. These do not count.
4. **Work:** each person labels alone in a copy of the sheet: text number, category, code, sentence that justifies it, doubt yes or no. They do not see the engine's answers, the AI labels or each other's.
5. **Agreement:** exact match per category and status, and Cohen's kappa over all pairs that at least one of them labelled. Below 0.80, stop, clarify the convention, start again on new texts.
6. **Settling:** the third person decides each disagreement in writing. Real ambiguities are kept and marked, not forced.
7. **Publication:** agreement before settling, labels, changes made to the AI labels, and engine scores against the human labels.
8. **Privacy:** volunteers' letters stay on an encrypted disk, without names, numbers or addresses, and are deleted on request.
