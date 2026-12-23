# Reading the role of each sentence

Experiment of version 0.8.1. Question: does the engine read better if it first asks what each sentence is doing, instead of starting from data names?

**Answer: a little.** Fewer clear denials are lost next to general advice, and nothing got worse. It does not fix the main problems. It was kept because it is small (about 4 ms per letter), explainable and never clears data alone.

## Roles

`lib/understand.ts` cuts the notice into sentences and list items, then gives each one role.

| Role                  | Example                                                         | Requested notion                              |
| --------------------- | --------------------------------------------------------------- | --------------------------------------------- |
| `reported`            | "Your name was copied."                                         | Confirmed fact                                |
| `possible`            | "Your passport may have been viewed."                           | Potential exposure                            |
| `excluded`            | "No passwords were taken."                                      | Explicit exclusion                            |
| `mixed`               | "Contracts were taken, card numbers were not."                  | Several claims: only the reader can sort them |
| `advice`              | "Never share your password."                                    | Recommendation or request                     |
| `hypothesis`          | "If you saved a card, it was copied."                           | True for some readers only                    |
| `history`             | "We first said passwords were taken", when a correction follows | Past statement, corrected                     |
| `open`                | "We cannot confirm that…"                                       | Insufficient information                      |
| `question`, `context` | "And my IBAN?" · "The incident began in May."                   | Nothing claimed                               |

A contradiction is not a role: it appears between sentences, and the existing reader and policy still handle it.

## Where it is used

1. **Before reading:** advice, questions and corrected statements about an item are left out when another sentence makes a claim about it. If they are the only mention, they stay.
2. **Before setting advice apart:** a sentence that makes a claim is no longer filed as general advice because it sits next to some.
3. **After reading:** when every sentence naming an item excludes it, and the reader is at least 90% sure, "excluded" is suggested. The person still has to agree.
4. **Double denials** ("there is no customer whose email was not included") never lead to a suggested exclusion.

Each conclusion still carries its sentences and their place in the text.

## Measured before keeping it

On opened texts, with the same reader. "Hidden" counts exposures never shown.

| Variant           |    200 fictional | 35 real letters | 8 French announcements |
| ----------------- | ---------------: | --------------: | ---------------------: |
| 0.8.0             | 91.1 · 28 hidden | 76.8 · 8 hidden |        51.1 · 6 hidden |
| Roles only        |        91.6 · 28 |        77.1 · 8 |               55.6 · 6 |
| New wordings only |         92.5 · 8 |        78.7 · 3 |               51.1 · 6 |
| **Both, kept**    |     **92.9 · 8** |    **78.9 · 3** |           **55.6 · 6** |

"Roles only" and "New wordings only" were measured with one more filter, described below, that was then removed. It changed scores by 0.2 points at most.

On sealed texts the gain is much smaller: +0.2 to +1.1 points. See the [benchmark](history/BENCHMARK_0.8.1.md).

## Tried and dropped

**"Is this the reader's data or the organization's?"** The most frequent false alarm is a word that describes the organization ("our phone lines"). A filter looked for "your", "of our customers" or a list of data nearby. It removed almost no error, and at first hid one real exposure. Dropped.

## What it does not solve

- A word that is not recognized is not read, whatever its sentence says.
- "Group A lost…, group B lost…": roles do not say which group the person belongs to.
- "Included your name, and may have included your address": both land in one sentence.
- Tables and code.
