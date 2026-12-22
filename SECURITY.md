# Security policy

## Supported version

Only the latest version on `main`, served at https://afterleak.vercel.app/, receives fixes.

## Reporting a vulnerability

Use [GitHub private reporting](https://github.com/enamont94/AfterLeak/security/advisories/new). If that page is unavailable, open an issue asking for a private contact, **without any technical detail**. Never include a real notice, password or personal data.

Please describe the version, the steps, the impact and a fictional example. This is a volunteer project: expect a first answer within about a week. There is no bounty.

In scope: data leaving the device unexpectedly, script execution, weak case encryption, a file that freezes the page, supply chain problems. Dangerous advice is a safety issue too: report it the same way or with the guidance form.

## Safeguards

Strict Content Security Policy, no HTML rendering of imported content, bounded files, two declared external destinations, a checksum on the downloaded reader, pinned dependencies and workflow actions, automatic audit and SBOM generation. Details: [threat model](docs/THREAT_MODEL.md) and [security audit](docs/SECURITY_AUDIT.md).

No independent penetration test has been carried out.
