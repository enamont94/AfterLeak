# Data flow

```mermaid
flowchart TD
  H[Static host] -->|Public files| C[Browser cache]
  C --> A[AfterLeak app]
  U[Redacted notice] --> L[Local matching]
  A --> L
  L --> R[Review in memory]
  M[Manual choices] --> R
  R --> P[Plan in memory]
  P -->|Explicit action| F[Print or save]
  P -->|Explicit action| E[Draft in mail client]
  P -->|Explicit action| S[Clipboard or share sheet]
```

| Data | Intended location and lifetime | Exit boundary |
| --- | --- | --- |
| Notice, matched excerpts | Local component state and temporary variables during review | No original notice in generated reports. Keep evidence out of URLs, logs and printable views. |
| Selections and progress | Local session | Actions, categories and completion can appear in exports. |
| Display name | Optional local input | Rendered title or explicitly personalized output. |
| Recipient | Optional draft panel | Passed to a mail handler on request. Delivery remains outside the site. |
| Language | Browser localStorage, afterleak.language | Persists until changed or site data cleared. |
| Static app | Service worker Cache Storage | Public assets only. Old versions are removed after the replacement activates. |
| HTTP request metadata | Hosting provider or external destinations | Provider retention is outside the app. No app-controlled retention period is claimed. |

Do not place a breach notice in a public URL. A site cannot prevent upstream logging of parameters supplied in the initial URL. Opening official references or GitHub transfers navigation control to another origin.
