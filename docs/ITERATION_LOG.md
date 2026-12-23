# Iteration log

One entry per cycle, newest first. Raw figures: [benchmark](BENCHMARK_RESULTS.md) and [details](history/BENCHMARK_0.9_DETAILS.md).

## Iteration 4: freeze and sealed reading

- **Commits:** `ac7ef59` (frozen), then the question on critical unknowns and this documentation.
- **Agents:** orchestrator; texts and labels made earlier by separate agents.
- **Result:** 64.6 → 74.2 without the download, 78.8 → 78.8 with it. Exposures not shown: 44 → 44 of 508. Release rule met: nothing more is hidden, nothing is suggested as spared.
- **Regression found:** a password in one real letter left unknown without a question. Corrected at once.
- **Lesson:** two rounds of added names brought nothing on unseen texts. Stop that strategy.
- **Tests:** 183 unit tests; 52 browser checks in Chromium, 51 in Firefox and WebKit. The first push failed there on one check that read the screen too early; corrected, then all green.
- **Production:** the 26 served files are identical to the tested build and the headers are as expected. Journeys were not replayed online: the host refused the automated browser (403), and this was not worked around.
- **Score:** 65.
- **Next:** [road to 95](ROAD_TO_95.md).

## Iteration 3: the engine stops saying "spared"

- **Commits:** `f9bd626` (audited) to `ac7ef59`.
- **Cause treated:** two lists of trap phrases had failed. This was the third attempt on the same defect, so the design changed: no suggestion at all, more context quoted.
- **Audit round 3:** veto lifted for the beta. On 101 new critical exposures: suggested as spared 6 → 0, missed in silence 8 → 7.
- **Found by the auditor and corrected:** quote too short, titles and cells that deny, wording that credited the source, browser checks failing at random.
- **Deliberate faults, first measure:** 48 of 87 caught by the unit tests. Tests added for risks, advice, emails, scam signs, breach list and sources of a conclusion.
- **Deliberate faults, second measure on the final engine, with a larger sample:** 74 of 99 caught (75%), one of them because it made the tests hang. The two samples differ: this is not an exact before and after. The 25 not caught are mostly fine rules on the layout of a text; the browser checks were not counted.

## Iteration 2: trap list and everyday names

- **Commits:** `69fb460`, `6e0bc16`.
- **Changes:** list of phrases that forbid "spared", everyday names, weights learned again, precautions for more unknown data, faster plan button, risk register, human validation pack.
- **Audit round 2:** **veto.** "Spared" still suggested for 15 of 143 new critical exposures. The corrections were fitted to the wordings of round 1.

## Iteration 1: learned table, plans, first sealed reading

- **Commit:** `742420c`.
- **Changes:** default reading learned from 3,181 labelled notices, advice 4.5.0, corrections from separate security, remediation and experience reviews.
- **Sealed reading of 205 notices:** 62.7 → 71.4 without the download, 75.3 → 75.9 with it. Not shown: 48 → 48 of 613.
- **Audit round 1:** **veto.** Exposed data suggested as spared, critical names unknown.

## Starting point

`6ddb1d8`, version 0.8.3-beta.1: 139 unit tests, 49 browser checks, [previous results](history/BENCHMARK_0.8.3.md) reproduced.
