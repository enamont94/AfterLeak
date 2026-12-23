# Benchmark of version 0.9

23 December 2026. Rules set beforehand: [protocol 9](../evaluation/PROTOCOL-9.md). [Details by language, status and category](history/BENCHMARK_0.9_DETAILS.md). Previous report: [0.8.3](history/BENCHMARK_0.8.3.md).

**What these figures are.** Automatic measures on 178 notices: 80 fictional French, 80 fictional English, 18 real letters from California. The expected answers come from AI agents, not people. Nobody using the product was observed.

## Verdict

- **Better without the download:** 74.2% against 64.6%, with 40% fewer questions.
- **No better at finding data:** 44 of 508 exposures are not shown, as before. The names added to the word lists did not help on unseen texts.
- **Version 1.0 goals missed**, except one.

## Sealed test

Each text was read once by each version, after the engine was frozen (`ac7ef59`).

|                                              | 0.8.3, no download | **0.9, no download** | 0.8.3, reader | **0.9, reader** |
| -------------------------------------------- | -----------------: | -------------------: | ------------: | --------------: |
| Micro-F1: right data and right status        |               64.6 |             **74.2** |          78.8 |        **78.8** |
| 95% interval                                 |              60–69 |                71–78 |         75–82 |           76–82 |
| French / English                             |        68.1 / 61.8 |          77.4 / 71.7 |   81.1 / 76.9 |     81.0 / 77.1 |
| 18 real letters only                         |               60.4 |                 65.4 |          68.9 |            69.0 |
| Exposures not shown, of 508                  |                 44 |                   44 |            46 |              44 |
| Critical exposures missed, of 76             |                  7 |                    6 |            10 |               6 |
| Exposed data suggested as spared             |                  2 |         0, by design |             1 |    0, by design |
| Questions per notice                         |                2.3 |                  1.4 |           0.9 |             1.3 |
| Useless questions                            |         174 of 417 |           121 of 241 |     57 of 153 |      122 of 222 |
| Exposure invented, of 54 notices without one |                  4 |                **6** |             4 |               3 |

**Changed after this test.** One critical item, a password in a real letter, was marked "unknown" without a question. Such an item is now always a question. On the same texts, no longer unseen, critical misses go from 6 to 5 and questions from 1.35 to 1.42 per notice. The change can only add questions.

## Goals

| Goal                                     |                                 Measured | Met? |
| ---------------------------------------- | ---------------------------------------: | ---- |
| 99% of critical exposures shown or asked |                         92.1% (70 of 76) | No   |
| F1 of 95%, overall and per language      |             74.2%; 78.8% with the reader | No   |
| No critical exposure suggested as spared | 0: the application no longer suggests it | Yes  |
| No urgent action missing                 |             14 of 253 with right answers | No   |

The first figure is uncertain: with 76 cases, the true rate may lie between about 84% and 96%.

## Does the person get the right plan?

The plan drawn from the answers is compared with the plan drawn from the expected answers, on the 129 notices that report something. The behaviours are **simulated**.

| What the person does                                                                 | Complete plans, 0.8.3 → 0.9 | Urgent actions missing, of 253 | Useless actions |
| ------------------------------------------------------------------------------------ | --------------------------: | -----------------------------: | --------------: |
| Answers nothing                                                                      |                    99 → 106 |                        46 → 22 |         57 → 35 |
| Says "I do not know" to everything                                                   |                     78 → 91 |                        98 → 45 |         21 → 16 |
| Answers every question right                                                         |                   113 → 112 |                        11 → 14 |         22 → 16 |
| Also ticks the common data that is missing                                           |                   118 → 118 |                          7 → 9 |         22 → 16 |
| Makes mistakes (1 answer in 10 at random, 1 omission in 5 unseen, 2% of wrong ticks) |               115.0 → 116.6 |                    11.8 → 10.7 |         98 → 96 |

No download. The three urgent actions lost with right answers came from the password described above. After the correction, that row reads 113 complete plans and 11 missing.

**Main gain:** someone who hesitates is much better protected. **Main cost of human error:** a few wrong ticks add many useless actions.

## Tests by an independent AI auditor

It wrote its own texts and did not write the code. It is not a human or professional audit.

| Round | Version audited | Verdict for the beta | Main finding                                                                                           |
| ----- | --------------- | -------------------- | ------------------------------------------------------------------------------------------------------ |
| 1     | `742420c`       | Veto                 | Exposed data still suggested as spared; critical names unknown                                         |
| 2     | `69fb460`       | Veto                 | The list of forbidden phrases only covered the phrases already seen; "no." read as a denial            |
| 3     | `f9bd626`       | **Lifted**           | Nothing suggested as spared in 101 new critical exposures; 7 missed in silence; browser tests unstable |

After round 3, the quote was extended to two sentences, the browser tests were made stable (52 of 52, three times), and titles or cells that deny led to a question. The auditor keeps its **veto on version 1.0**.

## What we learned

1. **Word lists have reached their limit.** On texts already studied, new words cut the misses from 48 to 27 of 613. On unseen texts: none. Finding data names needs learning from real notices labelled by people.
2. **Never suggesting "spared" is safer than recognizing traps.** Two rounds of trap lists failed on new phrases.
3. **An idea dropped:** quoting every sentence about the breach in which no data was recognized. It flagged half of the notices and rarely the right sentence.

## Limits

- Eighteen real letters, all American. No new real French text could be read: the sites refused, or were blocked by the network of the session.
- On `real-8`, two AI annotators agreed on 193 of 221 labels. They can share a mistake with the engine.
- Fictional notices are easier than real ones.
- An earlier sealed test of 205 notices, read before the audit corrections, gave 62.7 → 71.4 without the download and 75.3 → 75.9 with it ([protocol 8](../evaluation/PROTOCOL-8.md)).

## Reproduce

Fictional notices: [`final-13fr`](../evaluation/final-13fr.psv), [`final-13en`](../evaluation/final-13en.psv). Letters are public but not copied: [labels and links](../evaluation/real-8.tsv).

```sh
git checkout ac7ef59
node research/dump.mjs /tmp/data.json evaluation/final-13fr.psv evaluation/final-13en.psv
node research/evaluate.mjs /tmp/data.json rules
node research/predict.mjs public/reader /tmp/data.json /tmp/answers.json 0 1
node research/evaluate.mjs /tmp/data.json /tmp/answers.json
```

For a version before 0.9, add `OFFERS=1`: it did suggest "spared".
