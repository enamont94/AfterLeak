# Final audit

22 December 2026, version 0.5.0-beta.1. For 0.6.0-beta.1, see the [defects](../REMAINING_DEFECTS.md) and the [decision](../FINAL_GO_NO_GO.md). See the [initial audit](INITIAL_AUDIT.md) for the starting point.

An independent AI agent was asked to find reasons for failure. It reported 20 findings. All P0 and P1 items were acted on before release.

| Finding                                                                                    | Priority | Result                                                                         |
| ------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------------------------------ |
| "No evidence of misuse" read as "not exposed"                                              | P0       | Fixed, tested                                                                  |
| Contradictory or unknown data led to no action                                             | P1       | Fixed: treated as possible, or a question to ask                               |
| Saved case deleted or replaced without a question                                          | P1       | Fixed                                                                          |
| Back button or reload lost the work                                                        | P1       | Fixed: steps in history, warning before leaving                                |
| English users received French procedures                                                   | P1       | Partly fixed: country choice, US credit freeze; other countries remain general |
| Real notices flagged as scams                                                              | P1       | Fixed for the reported cases                                                   |
| Obvious scams not flagged                                                                  | P1       | Fixed for the reported cases; detection stays partial                          |
| Nothing for people who already replied to a scam                                           | P1       | Fixed: first action of the plan                                                |
| First action always "check the source"                                                     | P2       | Fixed: exposed card or password comes first                                    |
| Intimate data ignored                                                                      | P2       | Fixed: new category                                                            |
| Brand names read as data; partial card number treated as full                              | P2       | Fixed for common cases                                                         |
| Form locked after a refusal; letters lost                                                  | P2       | Fixed; letters still not saved in the case                                     |
| Hidden HTML part, "İ" evasion                                                              | P2       | Fixed                                                                          |
| Legal wording of letters                                                                   | P2       | Corrected from official templates; **still needs a lawyer**                    |
| Level of BIC or security code alone; focus and announcements; stale labels; PDF page limit | P3       | Fixed                                                                          |

Corpus 5, opened afterwards, exposed two more misreadings of everyday French wording. Those were fixed too, which shows that others probably remain.

## Three strongest arguments against the product

1. It adds an imperfect interpreter at a stressful moment.
2. Official services are maintained and offer human help.
3. It asks people to paste a sensitive letter into an unfamiliar site, a habit scammers like.

They remain valid. The answers so far are the review step, links to official help and local processing. Only the pilot can tell whether they are enough.
