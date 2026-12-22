# Accessibility and performance

Target: WCAG 2.2 AA. **No conformity is claimed**: automated tools find only part of the problems.

Checked by `npm run e2e` on the production build, in Chromium, Firefox and WebKit:

| Topic                                    | Check                                                                   |
| ---------------------------------------- | ----------------------------------------------------------------------- |
| axe-core, WCAG 2.0 to 2.2 A and AA rules | Every main screen, at 320, 375, 768, 1280 and 1920 px. No violation.    |
| Reflow                                   | No horizontal scrolling at those widths                                 |
| Keyboard                                 | Full journey at 320 and 1280 px; focus moves to the new title or result |
| Announcements                            | Status regions for results, errors and saving                           |
| Language                                 | `lang` follows the switch; page title follows the step                  |
| Reduced motion                           | The background stays still; it can also be paused                       |

To do by hand: NVDA, JAWS or VoiceOver reading, voice control, 200% native zoom, high contrast mode, and people with cognitive disabilities.

**Performance.** 135 kB of compressed JavaScript and 5 kB of CSS at first load. The PDF reader (133 kB, plus a 1.3 MB worker before compression) loads only when a PDF is opened. Lighthouse has not been run on this version; the earlier figures no longer apply.
