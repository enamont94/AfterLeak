# Decision for 0.5.0-beta.1: conditional go

> Kept as history. The current decision is in [FINAL_GO_NO_GO.md](../FINAL_GO_NO_GO.md). Figures and defect counts below are those of 0.5.0-beta.1.

22 December 2026. **Go** for a public beta and a pilot. **No go** for version 1.0 or wide promotion to victims.

1. **Does it solve a real problem?** Yes. People receive more notices each year and often lack clear next steps.
2. **Is it better than the alternatives?** Not proven. It is more private and specific than the search tools reviewed. 17Cyber remains better when fraud has happened, and a leaflet may be enough for simple cases.
3. **What is different?** Local reading of a notice, a plan by data and country, letters, and an encrypted case without an account. Search and password checks are not differentiators.
4. **What defects remain?** [Twelve listed](../REMAINING_DEFECTS.md), four of them P1.
5. **What are the risks?**
   - _Technical_: misread notices, one browser tested.
   - _Legal_: advice or letters followed as legal counsel; no lawyer has read them.
   - _Operational_: one maintainer, advice that ages, copycat sites.
6. **Can it stay free?** Yes. It has no paid dependency. Hosting is static and movable.
7. **Can one person maintain it?** Yes, if scope stays small: about 24 recommendations to recheck each quarter, dependencies and reports. Not with more countries and languages alone.
8. **What is unverified?** Usefulness, understanding, trust, legal accuracy, screen readers, other browsers, engine 3.5 on unseen text.
9. **What investment is needed?** Time from 20 pilot users, one security or privacy professional and one lawyer. No purchase is required today.
10. **Continue, pivot or stop?** Continue to the pilot, with a stated exit: if tailored plans do not beat a leaflet, **pivot** to a checklist without automatic reading.

## Conditions to lift

| Condition                                        | Proof                                                          |
| ------------------------------------------------ | -------------------------------------------------------------- |
| Pilot thresholds met                             | Published [protocol](../USER_VALIDATION.md) results               |
| Advice and letters reviewed                      | One completed [questionnaire](../PROFESSIONAL_REVIEW.md) per role |
| No false exclusion on a new human-written corpus | Published report                                               |
| No open P0 or P1                                 | [Defect list](../REMAINING_DEFECTS.md)                            |
