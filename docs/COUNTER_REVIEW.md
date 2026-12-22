# Counter-review record

An AI reviewer separate from the initial engine author tested additional fictional cases. This is a technical review, not independent human validation.

| Finding | Resolution and check |
| --- | --- |
| Denial followed by active theft assertion could stay excluded | Added active verbs and conflict regression tests in engine.test.mjs. |
| A negated safeguard could hide a subsequent disclosure | Added coverage for unprotected credentials and exposure. |
| Unknown data silently omitted from targeted recommendations | Review now calls out unresolved labels, suggests clarification and offers a possible status. |
| Manual and unknown paths previously identical | Separate direct fallback and manual selection tested in scripts/browser_checks.py. |
| Restart could discard choices | Added resume and confirmation for previous work. Reset requires confirmation when answers exist. |
| Keyboard focus returned to document body after language choice | Focus now lands on the hero heading. Checked at nine widths. |
| Wide form could clip in zoom simulation | Bounded the form width. Checked 640 px reflow and keyboard access. |

The five mandatory examples are part of the development checks. A separate 80-notice evaluation found additional errors. See [evaluation](TEST_STRATEGY.md). AI review does not satisfy the human pilot gate.
