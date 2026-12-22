# Security architecture and verification

## Delivery

Vercel serves a static build. The HTML policy blocks script network connections with connect-src 'none'. The HTTP policy additionally forbids framing and allows same-origin connections for the service worker’s static downloads. Browsers apply both policies to the document. Inline styles remain permitted for React layout and animation. Inline script and evaluation permissions are absent. Embedding this site on another page is blocked by frame-ancestors and X-Frame-Options. The referrer policy suppresses the referrer on external links. Permissions Policy disables camera, microphone, location, payment and selected sensors.

Separate control planes matter. A page CSP does not protect a compromised host, stop all top-level navigation, prevent users sharing deliberately or guarantee that browser tools never retain data. Check [MDN on connect-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src) and [worker-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/worker-src).

## Offline behavior

The build hashes the worker generator, filenames and asset bytes for cache invalidation. The digest is a version label, not a signature. Only shell files, icons, manifest and supported build assets enter Cache Storage. Installation fetches them without credentials. A failed install does not replace the active worker. A new worker waits until old sessions close, removes superseded caches for its own scope and claims clients. Runtime fetches never write responses to the cache. Root navigation with query parameters resolves to cached index.html. Unknown paths pass through normally.

## Supply chain

The workflow checks main and its pull requests in a single Linux job with a seven-minute timeout. A newer run cancels an older run on the same ref. Actions are pinned by commit. Checkout credentials are not persisted. Installation uses the lockfile with scripts disabled. The static check uses strict TypeScript control-flow diagnostics and local Markdown path validation. External links and actual deployment status still require separate verification. Dependabot is scheduled monthly with limited open pull requests. No billing settings were changed.

## Evidence and limits · 2026-12-21

- The baseline at 5f46a0d had an HTML CSP and HSTS at the public origin. HTTP framing and permission restrictions were missing in the sampled response.
- npm audit reported zero advisories for the baseline lockfile, 50 dependency entries including optional packages. Repeat after dependency changes. This result is tied to the registry and time of the check.
- A pattern review of baseline source and the visible text diffs of eight commits through 5f46a0d found no matches for common bearer, assignment, private-key or GitHub-token markers. This does not cover every secret format, binary, omitted diff or branch.
- An isolated Node 24 installation with scripts disabled built the baseline UI with the new worker. Local Chromium testing with simulated deployment headers confirmed offline reload with a query string, a blank input on reload and ten cached public files. A simulated worker version change retained an unrelated cache, removed prior scoped versions and activated after the old tab closed. Repeat on the integrated deployment.
- No certification, independent penetration test, legal assessment or guarantee of zero disclosure follows from these checks.

## Recheck

Run npm ci --ignore-scripts, npm audit --audit-level=high, npm test and npm run build on Node 24. Inspect response headers for the HTML and sw.js. Verify the service worker scope, cached file list and offline reload. Test a new build with an open tab, then close and reopen. Check both share previews and the OS mail handler using fictional data. Verify the browser makes no analysis request. A manual audit remains necessary when platform configuration changes.
