# Security policy

The current public beta on the main branch receives fixes. Older copies can remain in offline caches. To update, connect to the internet, visit the site, close all AfterLeak tabs and reopen it. Start a fresh session after saving any work you need.

## Report a concern

Use **Report a vulnerability** in GitHub’s Security tab if the repository offers private reporting. Otherwise open an issue asking the maintainer to establish a private channel. Include only a short, non-sensitive description of the affected component. Do not post personal data, notifications, tokens or instructions that put users at risk. Once a private channel exists, share a synthetic example, affected version, browser and expected behavior.

Maintainers should assess impact, reproduce with fictional data, repair the issue and add a regression test. Review the deployed app and cache transition before announcing a fix. No response-time commitment or independent security certification is implied.

## Before releasing

- Run npm ci with lifecycle scripts disabled, test, build and review dependency advisories.
- Review new storage, outbound requests, source URLs and exports against [the data flow](docs/DATA_FLOW.md).
- Test with a synthetic marker and inspect browser network activity, storage and exported reports. Opening a mail draft or sharing leaves the application boundary.
- Verify response headers, offline launch and update behavior on the intended domain. See [the security architecture](docs/SECURITY_ARCHITECTURE.md).
