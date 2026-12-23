# Accessibility and performance

Target: WCAG 2.2 AA. **No conformity is claimed**: automated tools find only part of the problems.

Checked by `npm run e2e` on the production build, in Chromium, Firefox and WebKit:

| Topic                                    | Check                                                                                 |
| ---------------------------------------- | ------------------------------------------------------------------------------------- |
| axe-core, WCAG 2.0 to 2.2 A and AA rules | Every main screen, at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 px. No violation. |
| Reflow                                   | No horizontal scrolling at those widths                                               |
| Keyboard                                 | Full journey at 320 and 1280 px; focus moves to the new title or result               |
| Announcements                            | Status regions for results, errors and saving                                         |
| Language                                 | `lang` follows the switch; page title follows the step                                |
| Reduced motion                           | The background stays still; it can also be paused                                     |

To do by hand: NVDA, JAWS or VoiceOver reading, voice control, 200% native zoom, high contrast mode, and people with cognitive disabilities.

**Dashboard.** Each chart has a text equivalent: level name and rank, "2 of 11 actions done", status written beside its symbol, and a sentence that sums up the map. Color is never the only sign. Nothing moves when reduced motion is on.

**Performance.** 187 kB at the first visit, compressed. On a simulated phone (processor four times slower, 1.6 Mbit/s, 150 ms delay), the main content appears in 1.5 s without any layout shift; CI fails above 2.5 s. The PDF reader and the precise reader load only when used. Not measured on a real phone. Lighthouse was not run.
