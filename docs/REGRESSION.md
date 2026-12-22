# Regression only · data previously inspected

Run `node benchmark.mjs` (regression) or `node benchmark.mjs --blind2` (second set) with Node.js 24 from the repository root. Add `--errors` for case IDs and disagreements, `--dev` for the development split or `--write` to refresh this report. Inputs are validated against evaluation/SHA256SUMS and checked for exact normalized duplicate text.

## Evaluation design

An additional 80 synthetic records were independently drafted by another AI agent from taxonomy IDs and the labeling protocol without inspecting code, previous cases or predictions. The second sample was frozen before evaluation. It is not a user study. The original 308 individually authored synthetic records include 100 development examples (including acceptance cases and app examples) and 208 separately authored evaluation examples. Labels were frozen before scoring. The evaluation examples include original wording, indirect statements, short fragments, lists, eight longer notices, mixed-language updates, generic reminders and notices with no matching data. No machine-generated permutations were counted as additional evidence. They are fictional, AI-authored and deliberately challenging. They do not measure real-world prevalence or independent human validation. Once public, the evaluation split should be considered regression data for further tuning. Freeze a new blind set before making performance claims.

Each PSV record is language | space-separated id:code labels | notice. A dash means no relevant category. Literal backslash-n denotes a line break. C means the notice asserts exposure, P possible, X explicitly excluded, U mentioned without a clear exposure assertion, D contradictory statements. Labels describe the notice only. Attribute labels follow semantic targets, so a password hash alone does not label a plaintext password. Some ambiguous annotations warrant independent review.

Primary metrics are micro-averaged across all document-category-status triples. A wrong status counts once as a false positive and once as a false negative. Category-only scoring ignores status. Support counts expected labels. Dashes indicate undefined ratios. Empty cases count in exact document agreement and can contribute false positives. Small category samples make individual percentages unstable.

## held-out results

Taxonomy 2.1.0 · 208 notices · 208 exact matches (100.00%).

Corpus SHA-256, verified at run time

```text
e74678889f95ae3530d93b52d60c2c939fd624a995f3e30a3b2684125d5aeb21  evaluation/development.psv
d1bad387f2e3b38fc109754964b1923e74df63f34b3b5a409ef9d463b5e5f5f8  evaluation/held-out.psv
76edc6e40370774337ec6fd68974f03d8c2897d4bea6d6084c51e07c47f9f0ff  evaluation/blind2.psv
```

Engine and taxonomy SHA-256 (concatenated source) `36d19e1fe71299d745723e91cdcee0c7643e962a6c82e8f4ca6779d645c08011`.

| Slice | Expected | TP | FP | FN | Precision | Recall | F1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Exact pairs | 245 | 245 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| Category only | 245 | 245 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| fr (93 notices) | 115 | 115 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| en (93 notices) | 103 | 103 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| mix (22 notices) | 27 | 27 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| CONFIRMED_EXPOSURE | 91 | 91 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| POSSIBLE_EXPOSURE | 44 | 44 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| EXPLICITLY_EXCLUDED | 58 | 58 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| UNKNOWN | 39 | 39 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| CONTRADICTORY_INFORMATION | 13 | 13 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| bank | 8 | 8 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| iban | 11 | 11 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| bic | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| card | 8 | 8 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| cvv | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| expiry | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| income | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| password | 18 | 18 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| hash | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| username | 8 | 8 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| session | 7 | 7 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| token | 7 | 7 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| question | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| name | 12 | 12 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| firstname | 5 | 5 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| birthdate | 8 | 8 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| birthplace | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| address | 8 | 8 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| nationality | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| idcard | 6 | 6 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| passport | 6 | 6 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| licence | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| proof | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| signature | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| identity | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| ssn | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| health | 8 | 8 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| prescription | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| insurance | 3 | 3 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| mutual | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| phone | 18 | 18 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| email | 19 | 19 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| ip | 5 | 5 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| history | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| location | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| device | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| messages | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| employer | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| payslip | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| contract | 4 | 4 | 0 | 0 | 100.00% | 100.00% | 100.00% |
| workaddress | 2 | 2 | 0 | 0 | 100.00% | 100.00% | 100.00% |

## Safety checks

These are counts of notices, not labels. An unmatched category will affect recall and is not included in the second count.

- Excluded, unknown or contradictory reference described as confirmed by the matcher: 0 notices.
- Confirmed or possible reference described as explicitly excluded by the matcher: 0 notices.
- No-category notices with at least one unexpected detection: 0 of 8.
