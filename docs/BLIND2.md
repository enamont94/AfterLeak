# Second blind evaluation

Run `node benchmark.mjs` (regression) or `node benchmark.mjs --blind2` (second set) with Node.js 24 from the repository root. Add `--errors` for case IDs and disagreements, `--dev` for the development split or `--write` to refresh this report. Inputs are validated against evaluation/SHA256SUMS and checked for exact normalized duplicate text.

## Evaluation design

An additional 80 synthetic records were independently drafted by another AI agent from taxonomy IDs and the labeling protocol without inspecting code, previous cases or predictions. The second sample was frozen before evaluation. It is not a user study. The original 308 individually authored synthetic records include 100 development examples (including acceptance cases and app examples) and 208 separately authored evaluation examples. Labels were frozen before scoring. The evaluation examples include original wording, indirect statements, short fragments, lists, eight longer notices, mixed-language updates, generic reminders and notices with no matching data. No machine-generated permutations were counted as additional evidence. They are fictional, AI-authored and deliberately challenging. They do not measure real-world prevalence or independent human validation. Once public, the evaluation split should be considered regression data for further tuning. Freeze a new blind set before making performance claims.

Each PSV record is language | space-separated id:code labels | notice. A dash means no relevant category. Literal backslash-n denotes a line break. C means the notice asserts exposure, P possible, X explicitly excluded, U mentioned without a clear exposure assertion, D contradictory statements. Labels describe the notice only. Attribute labels follow semantic targets, so a password hash alone does not label a plaintext password. Some ambiguous annotations warrant independent review.

Primary metrics are micro-averaged across all document-category-status triples. A wrong status counts once as a false positive and once as a false negative. Category-only scoring ignores status. Support counts expected labels. Dashes indicate undefined ratios. Empty cases count in exact document agreement and can contribute false positives. Small category samples make individual percentages unstable.

## blind2 results

Taxonomy 2.1.0 · 80 notices · 70 exact matches (87.50%).

Corpus SHA-256, verified at run time

```text
e74678889f95ae3530d93b52d60c2c939fd624a995f3e30a3b2684125d5aeb21  evaluation/development.psv
d1bad387f2e3b38fc109754964b1923e74df63f34b3b5a409ef9d463b5e5f5f8  evaluation/held-out.psv
76edc6e40370774337ec6fd68974f03d8c2897d4bea6d6084c51e07c47f9f0ff  evaluation/blind2.psv
```

Engine and taxonomy SHA-256 (concatenated source) `36d19e1fe71299d745723e91cdcee0c7643e962a6c82e8f4ca6779d645c08011`.

| Slice | Expected | TP | FP | FN | Precision | Recall | F1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Exact pairs | 107 | 95 | 13 | 12 | 87.96% | 88.79% | 88.37% |
| Category only | 107 | 107 | 1 | 0 | 99.07% | 100.00% | 99.53% |
| fr (35 notices) | 48 | 42 | 7 | 6 | 85.71% | 87.50% | 86.60% |
| en (35 notices) | 44 | 38 | 6 | 6 | 86.36% | 86.36% | 86.36% |
| mix (10 notices) | 15 | 15 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| CONFIRMED_EXPOSURE | 43 | 39 | 1 | 4 | 97.50% | 90.70% | 93.98% |
| POSSIBLE_EXPOSURE | 18 | 18 | 1 | 0 | 94.74% | 100.00% | 97.30% |
| EXPLICITLY_EXCLUDED | 24 | 18 | 1 | 6 | 94.74% | 75.00% | 83.72% |
| UNKNOWN | 17 | 15 | 10 | 2 | 60.00% | 88.24% | 71.43% |
| CONTRADICTORY_INFORMATION | 5 | 5 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| bank | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| iban | 5 | 5 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| bic | 1 | 1 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| card | 4 | 3 | 1 | 1 | 75.00% | 75.00% | 75.00% |
| cvv | 1 | 1 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| expiry | 1 | 1 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| income | 1 | 0 | 1 | 1 | 0.00% | 0.00% | 0.00% |
| password | 10 | 10 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| hash | 2 | 1 | 1 | 1 | 50.00% | 50.00% | 50.00% |
| username | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| session | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| token | 3 | 2 | 1 | 1 | 66.67% | 66.67% | 66.67% |
| question | 1 | 1 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| name | 3 | 3 | 1 | 0 | 75.00% | 100.00% | 85.71% |
| firstname | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| birthdate | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| birthplace | 1 | 0 | 1 | 1 | 0.00% | 0.00% | 0.00% |
| address | 4 | 2 | 2 | 2 | 50.00% | 50.00% | 50.00% |
| nationality | 1 | 0 | 1 | 1 | 0.00% | 0.00% | 0.00% |
| idcard | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| passport | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| licence | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| proof | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| signature | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| identity | 1 | 1 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| ssn | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| health | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| prescription | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| insurance | 1 | 1 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| mutual | 1 | 1 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| phone | 8 | 7 | 1 | 1 | 87.50% | 87.50% | 87.50% |
| email | 9 | 8 | 1 | 1 | 88.89% | 88.89% | 88.89% |
| ip | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| history | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| location | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| device | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| messages | 2 | 1 | 1 | 1 | 50.00% | 50.00% | 50.00% |
| employer | 1 | 1 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| payslip | 2 | 1 | 1 | 1 | 50.00% | 50.00% | 50.00% |
| contract | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| workaddress | 1 | 1 | 0 | 0 | 100.00% | 100.00% | 100.00% |

## Safety checks

These are counts of notices, not labels. An unmatched category will affect recall and is not included in the second count.

- Excluded, unknown or contradictory reference described as confirmed by the matcher: 0 notices.
- Confirmed or possible reference described as explicitly excluded by the matcher: 0 notices.
- No-category notices with at least one unexpected detection: 0 of 5.
