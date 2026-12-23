# Why version 0.8 misreads

23 December 2026. Every error of version 0.8, with the precise reader, on the texts opened after its release: 200 fictional notices, 120 misleading ones, 51 real American letters and 8 real French announcements. **314 errors, each read in its sentence and given one main cause.** The full list is in [errors-0.8.tsv](../evaluation/errors-0.8.tsv).

An AI agent did this sorting, alone. Another reader would move some errors from one cause to its neighbour. The large groups would remain.

## Causes and what they produce

| Cause                                       | Errors | Share | Main effect                                  | Example (shortened)                                     |
| ------------------------------------------- | -----: | ----: | -------------------------------------------- | ------------------------------------------------------- |
| Vocabulary: the wording was unknown         |     73 |   23% | 58 exposures never shown                     | "what you ordered", "government identification numbers" |
| Context: the word is not the reader's data  |     71 |   23% | 30 invented exposures, 39 needless questions | "our **phone** lines are down"                          |
| Hypothesis: "was" against "may have been"   |     34 |   11% | 29 statuses too strong or too weak           | "included your name, and may also have included…"       |
| Negation                                    |     34 |   11% | 21 spared data turned into questions         | "Les mots de passe sont hors de cause"                  |
| Neighbouring category                       |     26 |    8% | 18 invented exposures                        | "health plan member ID" read as a customer number       |
| Other group or other incident               |     22 |    7% | 14 invented exposures                        | "Current staff: … Former staff: …"                      |
| Time or correction                          |     18 |    6% | Old statement kept                           | "we first said passwords had been taken"                |
| Layout: tables, questions and answers, code |     14 |    4% | Mixed                                        | `ssh_key,FALSE`                                         |
| No claim read although there was one        |      9 |    3% | A question instead of an answer              | —                                                       |
| Advice or request taken for a claim         |      7 |    2% | Mixed                                        | "never share your password"                             |
| Damaged text                                |      6 |    2% | 4 exposures never shown                      | "V0TRE N0M"                                             |

## What it means

1. **The most dangerous error, an exposure never shown, is a vocabulary problem:** 58 of 62 cases. A better understanding of sentences cannot help with a word that was never noticed.
2. **The most frequent false alarm is a context problem.** The engine starts from data names, then asks what the sentence says. It never asks first whose data it is.
3. **Causes differ with the text.** Other groups, corrections and layouts come almost only from the misleading corpus, written to contain them. Real letters fail on wording, on "was" against "may have been", and on neighbouring categories.
4. **Some labels are debatable,** mostly "was" against "may have been" when a letter says that data vary from person to person, and neighbouring categories. They were not changed: the scores of 0.8 stand.

## What was done with it

| Cause                                          | Decision for 0.8.1                                                                        |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Vocabulary                                     | Wordings added for existing categories, no new category                                   |
| Advice, correction, negation                   | [Role of each sentence](DOCUMENT_UNDERSTANDING.md), used to choose what the reader weighs |
| Context                                        | A filter on "whose data is it" was tried and **dropped**: no measurable gain              |
| Hypothesis, other groups, layout, damaged text | Not solved. Listed in the [defects](REMAINING_DEFECTS.md)                                 |
