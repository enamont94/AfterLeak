# API registry

Checked on 22 December 2026. "Live" means called for real that day; "docs" means read in the official documentation.

## Integrated

|                    | Have I Been Pwned: breach list                                                                                                             | Pwned Passwords                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| Documentation      | [API v3](https://haveibeenpwned.com/API/v3)                                                                                                | [API v3](https://haveibeenpwned.com/API/v3#PwnedPasswords) |
| Endpoint used      | `GET https://haveibeenpwned.com/api/v3/breaches`                                                                                           | `GET https://api.pwnedpasswords.com/range/{5 characters}`  |
| Availability       | Live: HTTP 200, 1,063 breaches, 1,061 kept after validation (2 withdrawn by the source)                                                    | Live: HTTP 200, expected hash found                        |
| Browser access     | Live: `access-control-allow-origin: *`                                                                                                     | Live: same, and the `Add-Padding` header is allowed        |
| Price and key      | Free, no key                                                                                                                               | Free, no key                                               |
| Quota              | None published for this endpoint; cached 5 minutes by the service. AfterLeak allows one call per 3 s and keeps the answer for the session. | None published. Same local limit.                          |
| Coverage           | Breaches the service chose to list. Weak for many French incidents.                                                                        | Passwords seen in known breaches                           |
| Terms              | [CC BY 4.0](https://haveibeenpwned.com/API/v3#License): attribution and link, shown next to each result                                    | No attribution required                                    |
| Redistribution     | Allowed with attribution. AfterLeak does not republish the list.                                                                           | Not republished                                            |
| Personal data sent | None. IP address is visible to the service.                                                                                                | First 5 of 40 SHA-1 characters. IP address visible.        |
| Retention          | Set by the [provider's policy](https://haveibeenpwned.com/Privacy)                                                                         | Same                                                       |
| Dependency risk    | One operator. The app works without it.                                                                                                    | Same                                                       |
| If it fails        | Explicit message, manual choice stays available                                                                                            | Explicit message                                           |

Both can be switched off at build time: `VITE_DISABLE_HIBP=1`, `VITE_DISABLE_PWNED_PASSWORDS=1`. Contract tests: `tests/providers.test.mjs`. Requests have a timeout, a size limit and no referrer or cookies.

## Linked, not integrated

| Service                                                                                                 | Why it is only a link                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HIBP email search                                                                                       | Needs a [paid key](https://haveibeenpwned.com/Subscription) and does not allow browser calls. The free search on its own site is one click away.                       |
| [Mozilla Monitor](https://monitor.mozilla.org/)                                                         | No public API found. Its free scan remains available; the paid Plus plan [ended on 17 December 2025](https://support.mozilla.org/en-US/kb/monitor-plus-shutting-down). |
| [17Cyber](https://17cyber.gouv.fr/), [CNIL](https://www.cnil.fr/fr/plaintes), Cybermalveillance.gouv.fr | Official help. No API needed.                                                                                                                                          |

## Rejected

| Service                                              | Reason                                                                                                                                      |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Bring your own key for HIBP                          | The provider blocks browser calls, so a proxy would see both the key and the address. Too much risk for one feature already free elsewhere. |
| CERT-FR and CISA feeds                               | Public and free, but written for administrators. Showing them to victims adds noise.                                                        |
| ENISA                                                | No victim-oriented API found.                                                                                                               |
| DeHashed, LeakCheck, Intelligence X, BreachDirectory | They give access to raw leaked records. Incompatible with the project's rules, whatever their legality.                                     |

## Bundled knowledge

`AdvisoryProvider` (contacts by country) and `RemediationKnowledgeProvider` (versioned advice) are local. They have no network dependency and need manual review.
