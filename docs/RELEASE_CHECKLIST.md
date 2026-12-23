# Release checklist

Copy this list into the release notes and tick what was really done. A box left empty blocks a stable version. [Commands and rollback](OPERATIONS.md).

## Automatic, on every push

- [ ] Types, lint, unit tests, corpus fingerprints, old benchmarks
- [ ] Build, published files, licences, first-visit weight
- [ ] Browser journeys in Chromium, Firefox and WebKit
- [ ] Known vulnerabilities, list of components

## Before a beta

- [ ] New sealed corpora opened once, after freezing the engine; results published, good or bad
- [ ] No exposed item excluded without the person's agreement
- [ ] A person who only wants protection is never described as a victim, on screen, in the PDF, text and letters
- [ ] Opening animation, waves and logo present in `npm run dev` and in the build
- [ ] Case files of the previous version still open
- [ ] Defects, limits, score and changelog updated in the same commit

## After deployment

- [ ] Served files identical to the build of the same commit
- [ ] Security headers as in `vercel.json`
- [ ] Ten-minute manual check done, with date, device and browser

## Before version 1.0 only

- [ ] Macro-F1 of 95% on an unseen, representative corpus, including real French notices
- [ ] 20 people tested; results published
- [ ] Advice and letters read by an incident response professional, a data protection officer and a lawyer of each country offered
- [ ] Terms of the model's original training data checked by a lawyer
- [ ] iPhone, Mac, Android and one screen reader checked by hand
- [ ] Private vulnerability reporting switched on
