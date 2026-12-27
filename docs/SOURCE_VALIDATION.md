# Sources of the advice and of the legal wording

Checked on 23 December 2026 by AI agents, against the official pages as downloaded that day. The most important facts (fine deadlines, card blocking number, refund delay, US deadlines) were then checked a second time. **This is not a professional or legal review.**

Line by line, with the sentence found on each page: [advice](sources/advice-2026-12-23.tsv), [law](sources/law-2026-12-23.tsv). Both files describe the texts **before** the corrections below.

**Update, 0.8.3 (same day):** every page cited by an action has now been opened and read, in full or in part. The ten sources below were replaced or read for the first time. The two tables that follow describe the state before 0.8.2, for the record.

## Sources read for 0.8.3

| Action              | Official page                                                                                                                                                                                             | Applies to                 | What the page says                                                                                           | What it does not cover                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| `respond`           | [17Cyber](https://17cyber.gouv.fr/)                                                                                                                                                                       | France                     | Entry point for victims                                                                                      | Bank call: see card fraud                        |
| `phished`, `work`   | [NCSC, what to do](https://www.ncsc.gov.uk/collection/phishing-scams/what-to-do)                                                                                                                          | UK advice, used anywhere   | "Contact your bank and let them know", "Contact your IT department and let them know", "run a full scan"     | Signing out other devices                        |
| `password`, `reuse` | [CNIL](https://www.cnil.fr/fr/conseils-fuite-vol-donnees)                                                                                                                                                 | France, used anywhere      | Change your passwords, one per service                                                                       | —                                                |
| `session`, `apps`   | [CNIL, hacked social accounts](https://www.cnil.fr/fr/prevenir-reperer-et-reagir-face-au-piratage-de-ses-comptes-sociaux)                                                                                 | France, used anywhere      | « Déconnectez à distance les terminaux encore liés à votre compte », « Désactivez les applications tierces » | Mail forwarding rules. Page of 2015              |
| `statement`         | [Service-Public, direct debits](https://www.service-public.gouv.fr/particuliers/vosdroits/F20752)                                                                                                         | France                     | « le délai est de 13 mois après la date du débit », « réduit à 70 jours »                                    | —                                                |
| `reimbursements`    | [CNIL, health payers](https://www.cnil.fr/fr/violation-de-donnees-de-deux-operateurs-de-tiers-payant-la-cnil-ouvre-une-enquete-et-rappelle-aux)                                                           | France                     | Beware of messages about health refunds, check your accounts                                                 | Reporting care not received: **common practice** |
| `extortion`         | [NCSC, sextortion](https://www.ncsc.gov.uk/guidance/sextortion-scams-how-to-protect-yourself)                                                                                                             | UK advice, used anywhere   | "our advice is not to engage with the phisher"; paying "will likely encourage more scams"                    | Keeping evidence                                 |
| `keys`              | [NIST SP 800-57](https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-57pt1r5.pdf), partly read                                                                                              | US guide, used anywhere    | "All compromised keys shall be revoked; all affected keys shall be replaced, if needed"                      | Usage logs and billing                           |
| `wallet`            | [Swiss cyber security office](https://www.bacs.admin.ch/fr/26w33-fr)                                                                                                                                      | Switzerland, used anywhere | « Ne divulguez jamais votre "seed phrase" »; whoever has the words can move the funds                        | Moving funds to a new wallet                     |
| `watermark`         | [CNIL, renting](https://www.cnil.fr/fr/location-dun-bien-immobilier-quels-justificatifs)                                                                                                                  | France                     | FiligraneFacile, offered by the State, adds a watermark                                                      | What to write on it                              |
| `code`, `freeze`    | FTC, [codes](https://consumer.ftc.gov/consumer-alerts/2024/03/whats-verification-code-why-would-someone-ask-me-it) and [credit freeze](https://consumer.ftc.gov/articles/credit-freezes-and-fraud-alerts) | United States              | Never give a code to someone who asks; a freeze is free                                                      | —                                                |
| `credit-uk`         | [Stop! Think Fraud](https://stopthinkfraud.campaign.gov.uk/recovery-from-fraud/recovering-losses/what-to-do-if-your-identity-has-been-stolen/)                                                            | United Kingdom             | Check reports with the credit agencies, free; Cifas, £30 for two years                                       | —                                                |
| `credit-eu`         | [Irish data protection authority](https://www.dataprotection.ie/en/faqs/access-and-rectification/how-can-i-get-my-credit-ratingcredit-history)                                                            | Ireland, as an example     | A national register exists; how to get a copy                                                                | Other countries                                  |

**Still our own advice, shown as "common practice":** `pin`, `question`, `reimbursements`, `alerts`. Two are urgent: changing an exposed PIN and changing an exposed secret question. The [Banque de France FAQ on cards](https://www.banque-france.fr/fr/foire-aux-questions-la-carte-de-paiement) was read and does not cover an exposed PIN.

A child's data: the plan says that parents, as a rule, make requests for the child. The CNIL says so for [France](https://www.cnil.fr/fr/recommandation-2-encourager-les-mineurs-exercer-leurs-droits); this was not checked elsewhere.

## Read for 0.9

| Point                           | Official page                                                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Fake parcel messages            | [NCSC](https://www.ncsc.gov.uk/guidance/scam-missed-parcel-sms-messages)                                                             |
| Infected device                 | [Swiss cyber security office](https://www.bacs.admin.ch/en/device-infected)                                                          |
| Recovering a hacked account     | [NCSC](https://www.ncsc.gov.uk/guidance/recovering-a-hacked-account)                                                                 |
| Changing an exposed card PIN    | [CFPB](https://www.consumerfinance.gov/archive/blog/four-steps-you-can-take-if-you-think-your-credit-or-debit-card-data-was-hacked/) |
| Hacked account, steps in France | [Service-Public](https://www.service-public.gouv.fr/particuliers/vosdroits/F34010)                                                   |

The FTC site refused automated reading during this check.

## Added since 0.9

An AI agent read these pages on 26 December 2026. No professional did.

- US disputes and deadlines: Consumer Financial Protection Bureau pages.
- Each country now shows its own page where one was read. Where none was, the action keeps the French or American page, or says that it is common practice.
- Marked as common practice, without a direct source: health reimbursements, security questions, doubtful data, account alerts, Canadian credit alerts, the US identity PIN, health claims, French tax account, warning relatives (some of these cite a related page).
- **Not readable from our test environment, so not claimed:** irs.gov, identitytheft.gov, usa.gov, gov.uk, cifas.org.uk, impots.gouv.fr, medicare.gov and the Canadian Anti-Fraud Centre. A person must open them.

Of 53 actions, the cited page covers 31 in full and 13 in part. The other 9 say they have no direct source.

## First check, before 0.8.2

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

They refuse automated reading or could not be read in full. This was not bypassed. No action of the plan depends on them any more; some legal points of the letters do.

| Site                                                                              | Used by                               |
| --------------------------------------------------------------------------------- | ------------------------------------- |
| legifrance.gouv.fr, eur-lex.europa.eu, laws-lois.justice.gc.ca, canada.ca         | Letters for France, the EU and Canada |
| ico.org.uk                                                                        | UK letters                            |
| ameli.fr, economie.gouv.fr, cybermalveillance.gouv.fr (hacked account, blackmail) | Would be better French sources        |

## Known gaps

- Several actions marked "General" rest on French pages only. `bank-list` is offered in the whole EU with a French source.
- For the EU, "many authorities expect you to have written first" was not confirmed.
- For Switzerland, no source is cited for bank disputes.
- The EU payment directive was read on the British legislation site, not on EUR-Lex.
