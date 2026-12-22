# Defensive threat model

Scope covers the public static site, its build pipeline and the local analysis and export flow. It assumes an uncompromised browser and operating system. There is no application account boundary. Treat all pasted notices as untrusted text.

| Scenario | Control | Residual risk and validation |
| --- | --- | --- |
| A notice contains active markup or misleading instructions | Render excerpts as text. Use fixed reference links. Avoid direct HTML injection. | Check fictional markup displays literally. Detection cannot determine authenticity. |
| A visitor accidentally supplies personal details | Redaction guidance, manual path, local state and explicit export choices | Browser history restoration, extensions and shared screens remain risks. Check with fictional markers. |
| A recipient field contains extra destinations or headers | Restrict address syntax and encode the draft body | Mail handlers have different limits. Review the draft, test invalid input and keep a copy option. |
| Another site frames the application | Frame denial in Vercel response headers | A different static host must reproduce the headers. Check on production. |
| Stale or poisoned assets affect offline advice | HTTPS, scoped allowlist, versioned cache and waiting lifecycle | A compromised origin can supply new scripts. Verify ownership and review deployments. |
| Dependency or workflow changes alter the delivered app | Locked dependencies, limited workflow permissions, full action revisions and dependency checks | Review updates and transitive changes. Automated checks cannot establish package trust. |
| Incorrect interpretation leads to inappropriate advice | User review, source references and uncertainty labels | Verify with the affected organization. No independent confirmation or risk probability. |

Revisit before introducing server-side processing, analytics, authentication, report links or new sharing providers. Keep real notification content out of test fixtures and bug reports.
