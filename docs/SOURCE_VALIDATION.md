# Sources of the advice and of the legal wording

Checked on 23 December 2026 by AI agents, against the official pages as downloaded that day. The most important facts (fine deadlines, card blocking number, refund delay, US deadlines) were then checked a second time. **This is not a professional or legal review.**

Line by line, with the sentence found on each page: [advice](sources/advice-2026-12-23.tsv), [law](sources/law-2026-12-23.tsv). Both files describe the texts **before** the corrections below.

**Update, 0.8.2:** the three actions about changing an exposed password now rest on a [CNIL page](https://www.cnil.fr/fr/conseils-fuite-vol-donnees) that was read: change your passwords, start with the most important services, do not use one password for several services, keep them in a manager, turn on two-factor authentication. Changing the same password on your other accounts is said in so many words by the British [NCSC](https://www.ncsc.gov.uk/guidance/data-breaches). Passkeys and hashes are our additions.

## Result

|                     | Checked | Backed by the page |      Partly | Not covered by the page | Page not readable or fact not found |
| ------------------- | ------: | -----------------: | ----------: | ----------------------: | ----------------------------------: |
| Actions of the plan |      45 |                  5 |          22 |                       5 |                                  13 |
| Legal points        |      48 |                 28 | 7 imprecise |                       — |                                  13 |

No action was contradicted by its source, and no legal point was wrong. "Partly" often means that the page backs the main step, not every detail.

## What the application now says

Each action shows one of four notes, on screen, and the PDF repeats it with the list of sources.

| Note                                         | Meaning                                                                     |
| -------------------------------------------- | --------------------------------------------------------------------------- |
| "page read on" and a date                    | The page was read in full and deals with the action                         |
| "guide partly read on" and a date            | Long guide: only the useful sections were read                              |
| "official link, content not checked"         | The site refuses automated reading or was down. No date is claimed any more |
| "common practice, not detailed on this page" | The step is ours; the page only covers the subject                          |

## Corrected

| Subject                           | Before                                          | Now                                                                                                                                          |
| --------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Fine after plate cloning (France) | Link to a page that had moved, no deadline      | [Right page](https://www.service-public.gouv.fr/particuliers/vosdroits/F34375); 45 days, or 30 if the fine was increased                     |
| Card fraud (France)               | "Depends on the bank's review"                  | Refund by the next working day, unless the card was blocked late. [Source](https://www.service-public.gouv.fr/particuliers/vosdroits/F31324) |
| Bank unreachable (France)         | Nothing                                         | 0 892 705 705, day and night, paid call. Same source                                                                                         |
| List of bank accounts (France)    | "Not advised without suspicious activity"       | Useful as soon as identity theft is suspected. [Source](https://www.service-public.gouv.fr/particuliers/vosdroits/F2233)                     |
| Phone scams                       | Hang up and call back                           | Also: never approve a payment because a caller asks, never hand a card to a courier                                                          |
| New two-factor secret             | Lockout warning at the end                      | Warning first                                                                                                                                |
| After phishing                    | Scammers act "within the hour"                  | "Very quickly": no source gave the hour                                                                                                      |
| Swiss report                      | "Gives a first assessment"                      | The form helps follow trends. [Source](https://www.bacs.admin.ch/fr/piratage-fuite)                                                          |
| US debit card                     | 60 days                                         | Also 2 business days if the card was lost or stolen. [Source](https://www.consumerfinance.gov/rules-policy/regulations/1005/6/)              |
| US credit card                    | Write within 60 days                            | The letter must **arrive** within 60 days. [Source](https://www.consumerfinance.gov/rules-policy/regulations/1026/13/)                       |
| CNIL and Swiss complaints         | After an unsatisfactory reply                   | After contesting that reply first                                                                                                            |
| Canada                            | Remove the federal reference in three provinces | Except for banks, telecoms, airlines and data that crosses a border                                                                          |
| Swiss erasure                     | Article 32                                      | Article 32(2)(c)                                                                                                                             |

## A person must open these pages

They refuse automated reading. This was not bypassed.

| Site                                                                      | Used by                               |
| ------------------------------------------------------------------------- | ------------------------------------- |
| cybermalveillance.gouv.fr, hacked account page                            | `session`, `apps`, `question`         |
| 17cyber.gouv.fr                                                           | `respond`, `extortion`                |
| economie.gouv.fr, direct debits                                           | `statement`                           |
| ameli.fr, reimbursements                                                  | `reimbursements`                      |
| consumer.ftc.gov                                                          | `freeze`, `code`                      |
| investor.gov                                                              | `wallet`                              |
| ico.org.uk                                                                | `credit-uk`, UK letters               |
| citizensinformation.ie                                                    | `credit-eu`                           |
| filigrane.beta.gouv.fr (down that day)                                    | `watermark`                           |
| legifrance.gouv.fr, eur-lex.europa.eu, laws-lois.justice.gc.ca, canada.ca | Letters for France, the EU and Canada |

Start with the first line: three actions depend on it.

## Known gaps

- Several actions marked "General" rest on French pages only. `bank-list` is offered in the whole EU with a French source.
- For the EU, "many authorities expect you to have written first" was not confirmed.
- For Switzerland, no source is cited for bank disputes.
- The EU payment directive was read on the British legislation site, not on EUR-Lex.
