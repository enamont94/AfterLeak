# Accessibility and performance · 22 December 2026

A production build was served locally over HTTP on loopback. Tests used Chromium, Playwright and axe-core 4.14.1. No input from real users was collected.

| Check | Observation |
| --- | --- |
| 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 CSS px | No horizontal document overflow at welcome, home, review, checklist or sharing. Touch emulation below 768 px. |
| Keyboard | At widths 320, 640 and 1280, tab to language, enter, type, change a selection, generate the plan and toggle the first action with space. All three passed. Focus moves to the heading after language selection. |
| Reduced motion | Tested stationary canvas and pause/resume. Intro and typing effects honor the OS preference. |
| Zoom | A 640 px effective viewport checks reflow corresponding to a 1280 px window at 200%. This does not substitute for native zoom and screen reader testing. |
| axe | No violations returned across the five states at 375 and 1280 with WCAG 2 A/AA, 2.1 A/AA and 2.2 AA tags. Manual reading order, announcements and cognitive accessibility remain to evaluate. |

Lighthouse 13.9.1 mobile, one cold local run of the initial language screen. Performance 98, accessibility 100, best practices 100, SEO 92. LCP 2.31 s, CLS 0. No field INP or percentile claims. Lighthouse reported a CSP violation loading robots.txt through its network helper. The static file exists. We retained the restrictive document policy. Verify the public resource independently. No WCAG certification is claimed.

Reproduce with Lighthouse CLI against the preview origin, using the four categories performance, accessibility, best-practices and seo. [Browser test procedure](TEST_STRATEGY.md).
