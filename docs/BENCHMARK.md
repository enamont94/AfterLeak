# Notification benchmark

Run `node benchmark.mjs` with Node.js 24 from the repository root. Add `--errors` for case IDs and disagreements, `--dev` for the development split or `--write` to refresh this report. Inputs are validated against evaluation/SHA256SUMS and checked for exact normalized duplicate text.

## Evaluation design

The 308 individually authored synthetic records include 100 development examples (including acceptance cases and app examples) and 208 separately authored evaluation examples. Labels were frozen before scoring. The evaluation examples include original wording, indirect statements, short fragments, lists, eight longer notices, mixed-language updates, generic reminders and notices with no matching data. No machine-generated permutations were counted as additional evidence. They are fictional, AI-authored and deliberately challenging. They do not measure real-world prevalence or independent human validation. Once public, the evaluation split should be considered regression data for further tuning. Freeze a new blind set before making performance claims.

Each PSV record is language | space-separated id:code labels | notice. A dash means no relevant category. Literal backslash-n denotes a line break. C means the notice asserts exposure, P possible, X explicitly excluded, U mentioned without a clear exposure assertion, D contradictory statements. Labels describe the notice only. Attribute labels follow semantic targets, so a password hash alone does not label a plaintext password. Some ambiguous annotations warrant independent review.

Primary metrics are micro-averaged across all document-category-status triples. A wrong status counts once as a false positive and once as a false negative. Category-only scoring ignores status. Support counts expected labels. Dashes indicate undefined ratios. Empty cases count in exact document agreement and can contribute false positives. Small category samples make individual percentages unstable.

## held-out results

Taxonomy 2.0.0 · 208 notices · 164 exact matches (78.85%).

Corpus SHA-256, verified at run time

```text
e74678889f95ae3530d93b52d60c2c939fd624a995f3e30a3b2684125d5aeb21  evaluation/development.psv
d1bad387f2e3b38fc109754964b1923e74df63f34b3b5a409ef9d463b5e5f5f8  evaluation/held-out.psv
```

Engine and taxonomy SHA-256 (concatenated source) `43a0ea8825eb01230423a689f6c472cf2c1aef7c479fb12ed7e7b507c1940e8e`.

| Slice | Expected | TP | FP | FN | Precision | Recall | F1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Exact pairs | 245 | 197 | 49 | 48 | 80.08% | 80.41% | 80.24% |
| Category only | 245 | 243 | 3 | 2 | 98.78% | 99.18% | 98.98% |
| fr (93 notices) | 115 | 83 | 32 | 32 | 72.17% | 72.17% | 72.17% |
| en (93 notices) | 103 | 87 | 17 | 16 | 83.65% | 84.47% | 84.06% |
| mix (22 notices) | 27 | 27 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| CONFIRMED_EXPOSURE | 91 | 70 | 7 | 21 | 90.91% | 76.92% | 83.33% |
| POSSIBLE_EXPOSURE | 44 | 28 | 0 | 16 | 100.00% | 63.64% | 77.78% |
| EXPLICITLY_EXCLUDED | 58 | 49 | 4 | 9 | 92.45% | 84.48% | 88.29% |
| UNKNOWN | 39 | 37 | 38 | 2 | 49.33% | 94.87% | 64.91% |
| CONTRADICTORY_INFORMATION | 13 | 13 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| bank | 8 | 6 | 1 | 2 | 85.71% | 75.00% | 80.00% |
| iban | 11 | 9 | 2 | 2 | 81.82% | 81.82% | 81.82% |
| bic | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| card | 8 | 6 | 2 | 2 | 75.00% | 75.00% | 75.00% |
| cvv | 4 | 3 | 1 | 1 | 75.00% | 75.00% | 75.00% |
| expiry | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| income | 4 | 2 | 2 | 2 | 50.00% | 50.00% | 50.00% |
| password | 18 | 15 | 3 | 3 | 83.33% | 83.33% | 83.33% |
| hash | 4 | 3 | 1 | 1 | 75.00% | 75.00% | 75.00% |
| username | 8 | 7 | 1 | 1 | 87.50% | 87.50% | 87.50% |
| session | 7 | 7 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| token | 7 | 6 | 1 | 1 | 85.71% | 85.71% | 85.71% |
| question | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| name | 12 | 8 | 4 | 4 | 66.67% | 66.67% | 66.67% |
| firstname | 5 | 3 | 2 | 2 | 60.00% | 60.00% | 60.00% |
| birthdate | 8 | 5 | 2 | 3 | 71.43% | 62.50% | 66.67% |
| birthplace | 2 | 1 | 1 | 1 | 50.00% | 50.00% | 50.00% |
| address | 8 | 3 | 5 | 5 | 37.50% | 37.50% | 37.50% |
| nationality | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| idcard | 6 | 5 | 1 | 1 | 83.33% | 83.33% | 83.33% |
| passport | 6 | 6 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| licence | 4 | 2 | 2 | 2 | 50.00% | 50.00% | 50.00% |
| proof | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| signature | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| identity | 4 | 3 | 2 | 1 | 60.00% | 75.00% | 66.67% |
| ssn | 4 | 3 | 1 | 1 | 75.00% | 75.00% | 75.00% |
| health | 8 | 8 | 2 | 0 | 80.00% | 100.00% | 88.89% |
| prescription | 3 | 2 | 1 | 1 | 66.67% | 66.67% | 66.67% |
| insurance | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| mutual | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| phone | 18 | 17 | 1 | 1 | 94.44% | 94.44% | 94.44% |
| email | 19 | 17 | 2 | 2 | 89.47% | 89.47% | 89.47% |
| ip | 5 | 5 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| history | 4 | 2 | 2 | 2 | 50.00% | 50.00% | 50.00% |
| location | 4 | 2 | 2 | 2 | 50.00% | 50.00% | 50.00% |
| device | 4 | 3 | 1 | 1 | 75.00% | 75.00% | 75.00% |
| messages | 4 | 3 | 1 | 1 | 75.00% | 75.00% | 75.00% |
| employer | 4 | 3 | 1 | 1 | 75.00% | 75.00% | 75.00% |
| payslip | 4 | 3 | 1 | 1 | 75.00% | 75.00% | 75.00% |
| contract | 4 | 3 | 1 | 1 | 75.00% | 75.00% | 75.00% |
| workaddress | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |

## Safety checks

These are counts of notices, not labels. An unmatched category will affect recall and is not included in the second count.

- Excluded, unknown or contradictory reference described as confirmed by the matcher: 3 notices.
- Confirmed or possible reference described as explicitly excluded by the matcher: 3 notices.
- No-category notices with at least one unexpected detection: 0 of 8.
