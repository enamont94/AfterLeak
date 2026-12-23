# Browser compatibility

What was really run, on what. **WebKit is the engine of Safari, not Safari itself**: storage limits, memory limits on iPhone and VoiceOver can differ.

## Automated, on every push

Same production build and same security headers as the site, run by CI on Linux with Playwright 1.63. Reproduce with `BROWSER=firefox npm run e2e`.

| Check                                                  | Chromium | Firefox | WebKit |
| ------------------------------------------------------ | :------: | :-----: | :----: |
| Paste, review, confirm, plan at 320 to 1920 px         |    ✓     |    ✓    |   ✓    |
| PDF, EML and TXT import, unsupported and broken files  |    ✓     |    ✓    |   ✓    |
| Precise reader: download, reading, offline             |    ✓     |    ✓    |   ✓    |
| Damaged reader file refused, rules take over           |    ✓     |    ✓    |   ✓    |
| Company search, password check (simulated answers)     |    ✓     |    ✓    |   ✓    |
| Provider down                                          |    ✓     |    ✓    |   ✓    |
| Encrypted case: save, export, reopen, wrong passphrase |    ✓     |    ✓    |   ✓    |
| Offline reload with the server stopped                 |    ✓     |    ✓    |   ✓    |
| Company search while offline                           |    ✓     |    ✓    |   —    |
| Reset, Back button, letters kept                       |    ✓     |    ✓    |   ✓    |
| Whole journey with the keyboard                        |    ✓     |    ✓    |   ✓    |
| Automated accessibility rules (axe)                    |    ✓     |    ✓    |   ✓    |
| Dashboard: six widths, filters, map, links, motion     |    ✓     |    ✓    |   ✓    |
| Logo opening, moving waves, pause, reduced motion      |    ✓     |    ✓    |   ✓    |
| Content of the printed PDF                             |    ✓     |    —    |   —    |

— means not testable by script in that engine, not that it fails.

## Defects found this way

The company search field pushed its button 5 px outside the page in Firefox and WebKit. Chromium hid it. Fixed.

On screens under 380 px, a long letter name widened the whole plan in WebKit. Fixed.

## Never run

| Environment                        | Why                       | What to do                                                    |
| ---------------------------------- | ------------------------- | ------------------------------------------------------------- |
| Safari on a Mac, Safari on iPhone  | No Apple device available | [Manual protocol](OPERATIONS.md#after-deployment), 20 minutes |
| Chrome on Android                  | No device available       | Same                                                          |
| VoiceOver, NVDA, JAWS, TalkBack    | Needs a person            | Step 11 of the protocol                                       |
| Print dialog of Firefox and Safari | Needs a person            | Step 8                                                        |

The reader needs WebAssembly with fixed-width SIMD: Chrome 91, Firefox 89, Safari 16.4 or later. On older browsers it reports a problem and the rules are used.
