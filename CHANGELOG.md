# Changelog

## Unreleased

### Changed

- **The plan is more than twice as short.** Three actions first, the rest folded by moment. On the same letter: 1,300 visible words before, 541 now; 13.5 phone screens before, 5.5 now.
- **Beware of calls comes early.** Someone who quotes your data may be the thief. The advice used to be last.
- What only a suspicious message claims now waits until you have checked that message.
- Each action says which data or answer brought it.
- Actions for the United States, the United Kingdom, Canada and French tax accounts were added or corrected.
- The home page says who made AfterLeak and when a general AI is the better choice.

### Added

- What to say to a caller who knows your data, on one printable page.
- Reminders for your calendar, with neutral wording.
- Four fictional examples instead of one.

### Removed

- The dashboard, its counters, tabs and filters, the risk gauge and level, the data map and sending the plan by email.

### Fixed

- "Was not spared" is no longer suggested as spared.
- A pasted text cut at 30,000 characters now says so.
- Have I Been Pwned and Mozilla Monitor are no longer called official services.
- The automatic check of the test notices could never fail. It now has minimum rates, taken from a separate audit.

### Measured

- 90 fictional cases, two AI judges: a general AI gives 94% of the expected actions, AfterLeak 64 to 66% (55 to 56% in 0.9). [Results and limits](docs/strategy/16_AI_REPLACEMENT_AUDIT.md), in French.
- 380 fictional notices from a separate audit: 72.9% read correctly without the download, 33 of 565 exposures not shown.
- **Still no test with real users and no professional review.**

## 0.9.0-beta.1 — 23 December 2026

### Changed

- **AfterLeak never suggests "it was spared" any more.** It shows the sentence that contains a denial, and the next two, then asks a neutral question. An unanswered question never counts as "unaffected".
- **A new default reading.** The hand-written rules are now one opinion among others: a small table learned from 3,181 labelled notices weighs the clues around each data name. It is part of the page, with nothing to download, and works offline. [How it works](docs/ENGINE_V4_ARCHITECTURE.md#without-the-download-since-09).
- **"I do not know" now leads somewhere.** Each critical item left in doubt brings its harmless precautions.
- On a slow phone, the plan button answers at once instead of after 0.3 to 0.4 s.

### Fixed

- "Your Social Security no. was stolen": "no." was read as a denial. It means "number".
- Everyday names of critical data are now seen: "n° de compte", "n° SS", "SS#", "SIN", "acct number", "Visa number", a card's 4-digit code, psychiatric notes, "login details".
- Advice in the same message no longer cancels a question about data reported as stolen.
- Money leaving your account now comes before checking a suspicious message.
- A card exposed with its PIN is blocked. A card whose full number may be exposed is replaced.
- An unknown licence, tax number or security answer now brings its precautions.
- A second tab or a failed write can no longer lose a saved case.
- Critical data left "unknown" is always a question.
- Data listed under "Unaffected", or followed by "no" in a table, is no longer read as exposed. It becomes a question.
- The plan no longer says that the source cleared data when you did. It says "you indicated".
- A link to another site in a plain-text email is now noted.
- Asking for a result with an empty field says what is missing. Quotes are announced in their own language by screen readers. The five level names no longer overlap on very small screens.

### Measured

178 unseen notices, labels by AI agents ([results](docs/BENCHMARK_RESULTS.md)):

- Without the download: 64.6% → **74.2%**, and 1.4 questions per notice instead of 2.3.
- With it: 78.8%, unchanged, and more questions than before (1.3 against 0.9).
- **Exposures not shown: 44 of 508, unchanged.** The goals for version 1.0 are missed.
- An independent AI auditor refused the first two attempts and accepted the third for the beta, not for 1.0.

## 0.8.3-beta.1 — 23 December 2026

Reliability only: no new feature, category, animation or model.

### Fixed

- **Data that was exposed is no longer lost or suggested as spared** in wordings found by an independent AI audit: "without encryption", "was not encrypted", "savings account" in French ("épargne"), "may have been read". Doubtful wording now becomes a question.
- "Your login details", "access codes" and "password manager" lead to a question about the password. Bank login details lead to one about bank details. A card's "code secret" is asked as a PIN.
- When a message says that something of yours was taken and AfterLeak does not recognize it, it quotes the words and asks you to say what they are.
- An online space "reachable without a password", or the organization's own passwords, no longer make your password look stolen.
- "I think my data has leaked" now gives the advice for the data you ticked. It gave an almost empty plan.
- Asking your bank about a card and blocking it are two separate actions, so an old tick cannot hide the second.
- Blackmail advice also appears for photos, browsing history and personnel files. A step was added for a child's data.
- The text export now holds the country, the data, the risks, the limits and the sources, like the PDF.
- "Clear all" also unticks the first page. French letters no longer write "de les" or "à le".

### Changed

- The actions come right after the summary: on a phone, the list starts at 1.1 screens instead of 2.6 to 2.8.
- Every page cited by an action has now been read, in full or in part. Four actions rest on common practice and say so.

### Measured

Scores on unseen texts did not improve. [Results, including what the first test failed to see](docs/BENCHMARK_RESULTS.md).

## 0.8.2-beta.1 — 23 December 2026

Two fixes from the [product value audit](docs/PRODUCT_VALUE_AUDIT.md). The engine and the list of categories are unchanged.

### Fixed

- When a password is exposed, the plan always says to change it everywhere it is used, with a different one each time. This no longer depends on an optional box. The official page behind this advice is now one we could read.
- What the analysis missed is easier to add: common types of data are shown as boxes to tick instead of closed lists. The other categories are still there, one tap away.
- "I do not know" is now a clear answer, for one item or for the rest. The plan then says it may be incomplete and suggests asking the organization. An unticked item is never treated as unaffected.

### Measured

A simulation on the same 61 real letters, not a user test. [Results](docs/PRODUCT_VALUE_AUDIT.md#après-correction-version-082).

## 0.8.1-beta.1 — 23 December 2026

Evidence and trust: no new category, feature or animation.

### Changed

- The engine first looks at the role of each sentence. General advice about passwords no longer blurs "no password was taken".
- A double denial, such as "there is no customer whose email was not included", never leads to a suggested exclusion.
- About a hundred wordings added to existing types of data.
- Each action says how far its source backs it: page read, guide partly read, content not checked, or common practice. Dates are no longer shown for pages nobody could read.

### Fixed

- Advice and letters compared with the official pages: fine deadlines, card refund and blocking in France, US card deadlines, complaints to the French and Swiss authorities, scope of the Canadian law. [Full list](docs/SOURCE_VALIDATION.md).
- A link about cloned number plates led to the wrong page.

### Measured

On 189 unseen texts, 69 of them real, with the precise reader and against 0.8.0: exposed data never shown, 63 instead of 66 of 808; proposed as excluded by mistake, 0 as before. On 61 real letters, 67.1% instead of 66.4%.

### Known problems

- A small gain: the accuracy goals are still missed. New word lists help little on unseen texts.
- A stricter test shows real letters read less well than we had published. See the [benchmark](docs/history/BENCHMARK_0.8.1.md) and [defects](docs/REMAINING_DEFECTS.md).

## 0.8.0-beta.1 — 23 December 2026

A reliability release: no new category, no new screen.

### Changed

- When a sentence gives a reason to doubt, AfterLeak no longer suggests "excluded". It asks what the sentence says, without leaning either way.
- The notice is read in the background. A text built to be slow no longer freezes the page.
- Someone who goes on very quickly now gets the precise reader if it is already on the device.

### Added

- Words that look like data but are not recognized are listed on the review screen.
- Hundreds of wordings for the existing types of data, such as "the make-up of your household" or "your authenticator setup key".

### Measured

On 320 unseen notices, with the precise reader and against 0.7: exposed data never shown, 39 instead of 53 of 869; proposed as excluded by mistake, 1 instead of 5.

First test on real French texts: 51% on 8 public announcements. Too few to conclude, but far below the fictional notices.

### Known problems

- The overall score is slightly lower than 0.7 on the same texts (87.2% against 89.1%), because of the new questions. The goals are still missed. See the [benchmark](docs/history/BENCHMARK_0.8.1.md) and [defects](docs/REMAINING_DEFECTS.md).

## 0.7.0-beta.1 — 23 December 2026

### Added

- A dashboard for your plan: overview, priority level with its reasons, progress, data and their sentences, a map from data to threats to actions, and a report section.
- Sort and filter actions, mark them done, reopen them. A finished action never lowers a risk by itself.
- 93 types of data instead of 46. One-time codes, authenticator secrets, recovery codes, tokens, keys and sessions now get their own advice.
- Letters by applicable law: France, European Union, United Kingdom, United States, Canada, Switzerland, or none if you are not sure.
- A plan straight from the password check.

### Changed

- The scam warning weighs the wording: 91 of 100 unseen scams warned, against 32. It warns of 4 genuine messages in 100.
- "I want to protect myself" never speaks of a breach, on screen, in the PDF or in letters.
- Credit and reporting advice follows your country, not your language.
- The printed plan is shorter.

### Fixed

- Links inside the plan sent you back to the home page.
- Sentences such as "your IBAN, but not your password", "neither… nor…, but…" and "all except…" are read the right way round.
- A damaged reader download can repair itself.

### Known problems

- On unseen notices the reading reaches 91.8%, 84.4% on misleading ones. The 95% goal is missed. See the [benchmark](docs/history/BENCHMARK_0.8.1.md) and [defects](docs/REMAINING_DEFECTS.md).

## 0.6.0-beta.1 — 22 December 2026

### Added

- An optional precise reader: a small language model that runs on your device, offline after a 40 MB download.
- Questions. AfterLeak now asks you to confirm every excluded, contradictory or doubtful item. No answer never means "safe".
- A question that reveals most scams: does this message ask you to pay, call back, send a code or fill in information?
- The pixel logo opens the home page again. It stops at the first click or key and respects the reduced motion setting.
- Tests in Firefox and WebKit, 35 real breach letters and 320 new notices in the benchmark.

### Changed

- Reading engine 4. On unseen texts: 94.99% on fictional notices (76.48% before), 78.34% on real letters (37.79% before). The 95% goal is still not met.
- Data named only in the advice pages of a letter is listed apart, no longer counted as exposed.
- Letters are kept in the encrypted case.
- The scam warning states how often it fails.

### Fixed

- On a slow device, the cursor could leave the passphrase field while you typed. The case was then saved with a shortened passphrase and could not be reopened.
- The company search button overflowed the page in Firefox and Safari's engine.
- The security policy no longer allows inline styles.

### Known problems

See [remaining defects](docs/REMAINING_DEFECTS.md).

## 0.5.0-beta.1 — 22 December 2026

### Added

- Three entry points: a notice, a leak search, or simple prevention.
- Import of TXT, PDF and EML files, read on the device.
- Search in the public Have I Been Pwned list, and a private password check. Both are optional.
- Warning signs for scam messages, and a path for people who already replied.
- Explained risks: cause, data involved, unknowns and matching actions.
- Advice by country, with limits, sources and time frames up to 90 days.
- Four letter templates, notes, history, and an optional encrypted case.
- Browser, accessibility, offline and PDF tests in CI, and a software bill of materials.

### Changed

- New reading engine. It scored 81.93% on an unseen corpus (version 3.4), against 60.07% for the old one. The 95% goal is not met.
- The language follows the browser. The full-screen language question is gone.
- Unclear exclusions become "unknown" instead of "safe".

### Removed

- Typing effect, category gallery and the old rule set.

### Known problems

See [remaining defects](docs/REMAINING_DEFECTS.md).

## Earlier public beta — 21 December 2026

Local analysis in two languages, manual review, checklist, print and text export, offline use.
