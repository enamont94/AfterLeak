# Context engine · regression cycle 2.1

The original blind [evaluation](BENCHMARK.md) scored 197 correct category–status pairs out of 245 expected, with 49 false positives and 48 misses. Category-only F1 was 98.98%, while exact-pair F1 was 80.24%. The largest gap was the interpretation of what happened.

After unblinding, we inspected the incorrect predictions. No labels or scoring code were changed. The 208 items are now regression data. **Do not describe a rerun on this set as independent accuracy.** The rules reflect language observed in those records.

## Rule changes

- Additional French and English disclosure predicates, with context checks for broad verbs of visibility and transmission.
- Separate modifiers such as “without permission” from genuine denials. Explicit uncertainty and inability to rule something out retain priority over affirmative wording.
- Recognize scope exclusions, shared birth-date constructions and list headings without colons.
- Reduce confusion between medical diagnoses and technical diagnostics, or an employer’s identity and the employee’s identity.
- Add counterexamples to check that a visibility statement alone is insufficient and that list context does not carry into a subsequent instruction.

## Reproduction

Run `node --test --experimental-test-coverage engine.test.mjs`, `node benchmark.mjs --dev` and `node benchmark.mjs` with Node 24. Preserve the baseline report by omitting the write option.

On this revision the known sets produced 117/117 development pairs and 245/245 regression pairs. The 27 engine tests passed. Node measured 100% line and 96.77% branch coverage of engine.ts. Coverage indicates code paths reached, not semantic quality.

## Remaining risk

Natural-language rules cannot establish ground truth. Reported statements, disputed allegations, omitted predicates, deeply nested exceptions, ambiguous pronouns and lists crossing paragraphs can be misclassified. Absence of a detection has no evidentiary value. Manually check the full notice and ask the issuing organization for clarification.

Before further generalization claims, freeze code and collect an independently authored, newly labeled sample. Include naturally occurring fictional paraphrases, ordinary transactional messages without a breach, rare data classes, opposing statements and ambiguous fragments. Document disagreements and avoid testing the same sample repeatedly while adjusting rules.
