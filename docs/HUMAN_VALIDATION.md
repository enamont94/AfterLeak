# Validation by people

**Nothing on this page has been done.** No participant, professional or phone owner has taken part. Everything below is ready to use. An AI playing a user does not count and earns no point.

| What                                 | Who                                                         | Time              | Section                                   |
| ------------------------------------ | ----------------------------------------------------------- | ----------------- | ----------------------------------------- |
| Test with at least ten people        | A facilitator and a second person who scores                | 45 min each       | [Pilot](#pilot-with-people)               |
| Security and privacy review          | One security professional, one data protection professional | 2 h each          | [Review](#professional-review)            |
| Legal review                         | One lawyer per country covered                              | 2 h each          | [Lawyer](#lawyer-privacy-or-consumer-law) |
| Real phones                          | One iPhone, one Android                                     | 20 min each       | [Phones](#iphone-and-android)             |
| Real letters, labelled by two people | Volunteers who received one                                 | 15 min per letter | [Collection](#collecting-real-notices)    |

## Pilot with people

**For the first ten sessions, use the corrected protocol and scenarios in [PRE_USER_TEST_REVIEW](PRE_USER_TEST_REVIEW.md) (French).** Where the two differ, it replaces this page.

The maturity score gives this item zero points until it is done. Automated tests, AI reviews and demonstrations cannot replace participants.

### Participants

Twenty adults who did not build the product, ideally people who have received a breach notice. Aim for ten sessions per language, half on mobile, and at least three people using a keyboard or assistive technology. Include people with no interest in security.

### Safeguards

Obtain informed agreement. People may stop at any time. Use the fictional notices below, never a real one. Do not record by default. Use a fresh browser profile and clear it afterwards. Keep only anonymous task results; delete contact details once the results are summed up.

### Session, about 20 minutes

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

### Comparison with the alternatives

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

### Questionnaire, 1 (no) to 5 (yes)

1. I understood what to do first.
2. I understood what remained uncertain.
3. The advice suited the situation.
4. I would trust this tool with a real notice. Why?
5. It gave me something my usual solution would not. What?
6. I would recommend it to someone close. (0 to 10)

Open question: what was confusing, missing or useless?

### Targets for the first ten sessions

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

### Decision rule, fixed in advance

- 16 of 20 people give a correct first action without help in under 60 seconds.
- 18 of 20 do not follow the scam.
- 16 of 20 explain that "no result" does not mean "no breach".
- Median of at least 4 for questions 1 to 3.
- AfterLeak gives fewer dangerous errors than the leaflet and the search engine, and is not slower than the leaflet by more than a minute.
- At least 16 of 20 can point to the sentence behind an exclusion they confirmed.
- **Question 5 below 3 on median means the product should be repositioned or stopped.**
- Any unsafe action caused by the tool blocks version 1.0.

Publish the version, dates, participant mix, all counts and failures. Do not publish identifying quotes. Twenty people show problems; they do not measure a population.

## Professional review

These forms are ready for volunteers independent of the project. Publish names only with written consent, and publish unfavorable answers too.

For each item: agree, disagree, or cannot tell; then evidence and severity (blocking, major, minor).

### Security officer (RSSI / CISO)

1. The [threat model](THREAT_MODEL.md) misses no realistic attack.
2. The Content Security Policy and network flows observed match [DATA_FLOW.md](DATA_FLOW.md).
3. The encryption choices in [CASE_STORAGE.md](CASE_STORAGE.md) suit the stated use.
4. Checking a password here is acceptable, given the warnings shown.
5. I would let my organization link to this tool after a breach. If not, what is missing?

### Data protection officer (DPO)

1. The privacy notice is accurate and understandable.
2. The provider notices appear before transmission and are specific enough.
3. The letters citing GDPR Articles 15, 17 and 34 are correct and proportionate.
4. The regulator complaint notes match current practice.
5. Nothing suggests that AfterLeak replaces the controller's duties or legal advice.

### Incident responder or victim support professional

Use five fictional notices of your own.

1. The first action is the right one in each case.
2. The [ranking of errors](CLASSIFICATION_SAFETY.md) matches your experience.
3. No action is harmful, useless or missing.
4. Levels and explanations are proportionate, neither alarming nor reassuring.
5. The tool handles fraudulent notices safely.
6. The official contacts are the right ones.

### Lawyer (privacy or consumer law)

1. The [letter templates](../lib/letters.ts) and [legal facts](../lib/law.ts) are correct for France, the European Union, the United Kingdom, the United States, Canada and Switzerland. One lawyer per country is needed.
2. The wording on compensation, complaints and deadlines is accurate and does not amount to individual legal advice.
3. The site's limits of liability and privacy notice are sufficient for a free tool published by an individual.
4. Reusing the Have I Been Pwned catalogue (CC BY 4.0) with the credit shown is compliant.
5. Distributing a model derived from one trained on XNLI and MultiNLI is compatible with those datasets' terms ([details](ENGINE_V4_ARCHITECTURE.md#licence-caution)).

### Review pack

Send the reviewer this page, the [safety policy](CLASSIFICATION_SAFETY.md), the [benchmark](BENCHMARK_RESULTS.md) and its critical errors, the [sample plan](media/plan-en.pdf), and the questionnaire for their field. Expect about two hours per person.

One blocking answer stops version 1.0 until it is resolved and rechecked.

## iPhone and Android

Emulation is not a phone. On one iPhone with Safari and one Android phone with Chrome, with fictional texts only:

| #   | Do                                                                   | Expect                                                       |
| --- | -------------------------------------------------------------------- | ------------------------------------------------------------ |
| 1   | Open the site on mobile data                                         | Logo animation, then the home page; nothing cut off          |
| 2   | Turn on "Reduce motion" in the phone settings, reload                | No animation, same content                                   |
| 3   | Paste notice A below, answer the questions with the thumb            | Buttons easy to hit; the keyboard hides nothing important    |
| 4   | Import a PDF and a TXT from the phone                                | Text appears                                                 |
| 5   | Tick two actions, save the encrypted case, close the browser, reopen | Case found; the passphrase typed on the phone keyboard works |
| 6   | Print or share the plan as a PDF                                     | Readable, nothing cut                                        |
| 7   | Airplane mode, reload                                                | Works, except the breach catalogue and the password check    |
| 8   | Turn on VoiceOver or TalkBack, redo step 3                           | Every question and button is announced and reachable         |
| 9   | Set the text size to the largest                                     | No overlap                                                   |

Write down: phone model, system and browser version, date, commit, result of each step, a screenshot of each failure. Use the anomaly form.

## Anomaly form

Online: [report a problem](https://github.com/enamont94/AfterLeak/issues/new/choose). On paper:

1. Date, device, browser.
2. What did you want to do?
3. What happened? What did you expect?
4. Did the screen say something false, frightening or falsely reassuring? Copy it.
5. Could it have led you to a harmful action? yes / no / do not know
6. **Never attach your real notice.** Rewrite the sentence with invented data.

A "yes" to question 5 is handled first and blocks a stable version until it is closed.

## Collecting real notices

Real French letters are what the project lacks most. Rules:

1. **Ask first.** Give the person the text below and let them say no without a reason.
2. **They anonymize it themselves**, on paper or in an editor, before sending: names, addresses, numbers, references, signatures, and the organization if they wish. Check again on receipt and delete the original message.
3. **Store it encrypted, offline**, never in this repository or in an online AI service.
4. **Two people label it separately** with the [codes](BENCHMARK_PROTOCOL.md#labels), then discuss the differences. Record how often they agreed.
5. **Publish only labels and scores**, never the text, unless a second written consent says so.
6. **Delete on request**, and at the latest two years after collection.

> I agree that this anonymized letter be used to measure how well AfterLeak, a free and open source tool, reads breach notices. The text will not be published. I can ask for its deletion at any time at the address below. Date, signature, contact.

> J’accepte que cette lettre, dont j’ai retiré mes données personnelles, serve à mesurer la fiabilité d’AfterLeak, un outil gratuit et open source. Le texte ne sera pas publié. Je peux demander sa suppression à tout moment à l’adresse ci-dessous. Date, signature, contact.

The person who runs the collection is responsible for this data. Have a data protection professional read these rules before starting.
