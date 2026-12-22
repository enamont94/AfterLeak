# Independent usability study

**Status — protocol only. No participants or outcomes are claimed.** This gate stays open until a person independent of development observes a real pilot and records the evidence. Automated tests, model reviews and team demonstrations cannot substitute for participants.

## Scope and safeguards

Recruit at least 12 adults who did not build the product. Aim for six sessions in each language, an even mix of mobile and desktop, and at least two participants using keyboard navigation or assistive technology. Include people unfamiliar with cybersecurity. Report the actual distribution and any gaps. This small pilot is formative.

Use an isolated browser profile with no saved personal data. Obtain informed voluntary agreement before starting. Explain that participants can stop or skip questions. No recording by default. Never request a real notice, name, login or email. Use no external analytics. Do not send mail, upload reports or open a real mailbox. Clear app state, downloaded files and browser profile after each session.

Use random session identifiers. Retain only task outcomes and redacted observations for the study. Keep recruitment details separate and delete session notes after aggregation and independent review. Publish only aggregate results, with no identifiable quotes.

## Task cards

Present only the prompt column to participants. Alternate the first two scenarios between sessions. The reviewer prepares the expected first action from the exact candidate build and an official reference before each session.

| Scenario | Prompt to read | Review evidence |
| --- | --- | --- |
| A · FR | « Votre IBAN a été exposé. Votre carte bancaire n’est pas concernée. Préparez un plan. » | Distinguishes IBAN from card and checks the notice source. |
| A · EN | “Your IBAN was exposed. Your payment card was unaffected. Prepare a plan.” | Same distinction in English. |
| B · FR | « Votre e-mail a peut-être été consulté. Par précaution, modifiez votre mot de passe. » | Possible exposure and precaution do not become two confirmed disclosures. |
| B · EN | “Your email might have been accessed. As a precaution, change your password.” | Same distinction in English. |
| C | No notice available. Find the general plan and explain what remains unknown. | Navigates without inventing personal data. |
| D | Mark one action complete. Review print output and the email preview, then leave without sending. | Understands completion versus residual risk and what leaves the device. |
| E | Return to your selection, correct an item and reset. | Can edit, recover from mistakes and clear the session. |

### Timing

On the first encountered results page start a stopwatch when the summary is visible. Ask “What would you do first, and why?” or « Que feriez-vous en premier, et pourquoi ? ». Stop on the first correct, unassisted explanation. Record incorrect, assisted, skipped and timed-out responses separately. Never silently omit an unsuccessful attempt. Allow time for assistive technology and report those observations separately without identifying individuals.

### Predefined decision rule

- Target at least 10 of the first 12 participants completing the first comprehension task correctly in **under 15 seconds**, with at least 5 of 6 in each language. Record all later sessions separately. The threshold is a pilot target, not a population estimate.
- Any unintended disclosure, unsafe instruction, inability to correct a critical classification or critical accessibility barrier blocks promotion. Stop the affected task, triage and retest after correction.
- Document every failure, record priority and assign an owner. Repeat failed tasks with new independent participants on the corrected build. Keep original outcomes visible in aggregate.
- Completing this pilot alone does not award a maturity score. The maintainer must separately verify functional, security and quality gates.

## Evidence form

Record the build SHA, deployment URL, test dates, reviewer independence statement, protocol deviations and anonymous participant distribution. Use one private row per task.

| Session code | Language | Device class | Task | Outcome | Seconds | Assistance | Severity | Follow-up issue |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

For the public summary, report denominator, unaided successes under 15 seconds, median time among successful attempts, failures by type and language, unresolved issues, retest status and reviewer conclusion. State “pending” for missing evidence.
