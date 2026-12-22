# Technical release gates

1. **Detection** — preserve current labels, commission independent bilingual annotation and adjudication of a fresh corpus. Test all five statuses, especially negation and uncertainty. Require precision, recall and F1 each at least 95% for category plus status before claiming that target.
2. **User validation** — run the [independent pilot](USER_VALIDATION.md). Check that people identify a first action and recognize uncertainty within 15 seconds. Publish aggregated results only.
3. **Accessibility** — complete native zoom, screen reader and Safari/Firefox checks. Resolve the Lighthouse robots audit without relaxing document privacy.
4. **Operations** — verify hosted CI and deploy checks. Recheck official references and refresh dated actions. Publish a signed release only after the remaining blockers are addressed.

[Project roadmap](../ROADMAP.md) · [Assessment](QUALITY_SCORE.md) · [Limits](KNOWN_LIMITATIONS.md)
