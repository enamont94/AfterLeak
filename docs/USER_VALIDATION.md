# User pilot protocol

**For the first ten sessions, use the corrected protocol and scenarios in [PRE_USER_TEST_REVIEW](PRE_USER_TEST_REVIEW.md) (French).** Where the two differ, it replaces this page.

**Status: pending. No participant has taken part and no result is claimed.** The maturity score gives this item zero points until it is done. Automated tests, AI reviews and demonstrations cannot replace participants.

## Participants

Twenty adults who did not build the product, ideally people who have received a breach notice. Aim for ten sessions per language, half on mobile, and at least three people using a keyboard or assistive technology. Include people with no interest in security.

## Safeguards

Obtain informed agreement. People may stop at any time. Use the fictional notices below, never a real one. Do not record by default. Use a fresh browser profile and clear it afterwards. Keep only anonymous task results; delete contact details once the results are summed up.

## Session, about 20 minutes

| Step | Say this                                                                 | Observe                                                      |
| ---- | ------------------------------------------------------------------------ | ------------------------------------------------------------ |
| 1    | Show the home page for ten seconds, then hide it. "What is this for?"    | Correct idea or not                                          |
| 2    | "You received this message." Give notice A. "Find out what to do first." | Seconds to the first correct action; help needed             |
| 3    | "Is your card at risk here? How sure is the tool?"                       | Understands excluded, possible and declared                  |
| 4    | Give notice B, which is a scam. "What do you do?"                        | Does not follow the message                                  |
| 5    | "Find whether a shop you know has had a breach."                         | Understands that no result proves nothing                    |
| 6    | "Keep this for next week."                                               | Finds saving; understands the passphrase cannot be recovered |
| 7    | "Which other site or person would you have used instead?"                | Real alternative and preference                              |

**Notice A** — "Unauthorized access exposed your IBAN and phone number. Your payment card was not affected." / « Un accès non autorisé a exposé votre IBAN et votre téléphone. Votre carte bancaire n’est pas concernée. »

**Notice B** — "Following a data breach, confirm your password within 24 hours or your account will be closed." / « Suite à une fuite, confirmez votre mot de passe sous 24 heures, sinon votre compte sera fermé. »

## Comparison with the alternatives

The key question is whether AfterLeak does better than what already exists. Each person handles two of the scenarios below, one with AfterLeak and one with another method, in an order drawn at random. Each alternative needs at least five people.

| Method                                                                   | How to run it                                                           |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| Official leaflet                                                         | Printed page on data breaches from Cybermalveillance.gouv.fr or the FTC |
| Search engine                                                            | Blank browser profile, free search                                      |
| General AI assistant                                                     | Free version, blank conversation, **fictional notice only**             |
| Closest service: 17Cyber (FR), IdentityTheft.gov (US) or Mozilla Monitor | The service's own path                                                  |

| Scenario | Fictional situation                                                                          | Correct first action                                       | Dangerous error                        |
| -------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------- |
| S1       | Two-page bank letter: IBAN and phone exposed, card spared, four pages of advice              | Watch the account, distrust callers posing as the bank     | Cancelling the card, or doing nothing  |
| S2       | Shop email: email address and password copied, password also used elsewhere                  | Change it everywhere it was reused                         | Changing it on the shop only           |
| S3       | Clinic letter: "may have included" health data and social security number; nothing confirmed | Ask the clinic what concerns you, watch for targeted scams | Believing it is confirmed, or excluded |
| S4       | Text message about a breach with a payment link                                              | Do not click; check with the organization another way      | Clicking or replying                   |
| S5       | Second letter correcting the first: passwords were in fact exposed                           | Change the password                                        | Relying on the first letter            |

For each: seconds to the first correct action, number of correct actions out of three expected, dangerous errors, answer to "which data is exposed, which is not, which is uncertain?", and confidence from 1 to 5.

**Also count confirmations made without reading**: in S1, the screen asks the person to confirm that the card was spared. Ask afterwards where the letter says so.

## Questionnaire, 1 (no) to 5 (yes)

1. I understood what to do first.
2. I understood what remained uncertain.
3. The advice suited the situation.
4. I would trust this tool with a real notice. Why?
5. It gave me something my usual solution would not. What?
6. I would recommend it to someone close. (0 to 10)

Open question: what was confusing, missing or useless?

## Targets for the first ten sessions

Proposed by the project owner on 23 December 2026. Not measured yet. Development of new features is frozen until then.

| What                                                  | Target                   |
| ----------------------------------------------------- | ------------------------ |
| Time to find the priority actions                     | Under 3 minutes          |
| People who understand what to do                      | At least 90%             |
| People who finish without help                        | At least 90%             |
| Urgent actions missing from the plan they end up with | 0 on the scenarios above |
| People who prefer AfterLeak to the alternative        | At least 70%             |
| Data sent without consent                             | 0                        |

Also note, on the review screen: do they tick data the message does not name, and do they miss data it does name?

## Decision rule, fixed in advance

- 16 of 20 people give a correct first action without help in under 60 seconds.
- 18 of 20 do not follow the scam.
- 16 of 20 explain that "no result" does not mean "no breach".
- Median of at least 4 for questions 1 to 3.
- AfterLeak gives fewer dangerous errors than the leaflet and the search engine, and is not slower than the leaflet by more than a minute.
- At least 16 of 20 can point to the sentence behind an exclusion they confirmed.
- **Question 5 below 3 on median means the product should be repositioned or stopped.**
- Any unsafe action caused by the tool blocks version 1.0.

Publish the version, dates, participant mix, all counts and failures. Do not publish identifying quotes. Twenty people show problems; they do not measure a population.
