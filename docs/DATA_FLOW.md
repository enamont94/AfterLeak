# Data flows

| Data                                  | Where it lives                                                       | Can it leave the device?                                     |
| ------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------ |
| Notice, excerpts, imported file       | Page memory                                                          | No                                                           |
| Statuses, progress, notes, history    | Page memory; encrypted storage or file if the person asks            | Only through an export, print, copy or mail draft they start |
| First name                            | Page memory                                                          | Printed plan; other exports only if ticked                   |
| Case passphrase                       | Input field while the page is open                                   | No                                                           |
| Language                              | `localStorage`, key `afterleak.language`, only after a manual switch | No                                                           |
| Encrypted case                        | `localStorage`, key `afterleak.case`, only on request                | No                                                           |
| App files, PDF reader, precise reader | Service worker cache                                                 | Not personal                                                 |

## Network requests

| Trigger                       | Destination              | Sent                                                      | Not sent                  |
| ----------------------------- | ------------------------ | --------------------------------------------------------- | ------------------------- |
| Opening the site              | Vercel                   | Ordinary request metadata, such as IP address and browser | Anything typed            |
| "Download" the precise reader | The site itself (Vercel) | A request for four public files                           | The notice                |
| "Download list and search"    | haveibeenpwned.com       | A request for the full public list                        | The search term           |
| "Check" a password            | api.pwnedpasswords.com   | First 5 of the 40 characters of its SHA-1 hash            | The password or full hash |
| Following a link              | That site                | Ordinary navigation, without referrer                     | Anything typed            |

The Content Security Policy blocks every other destination. A test fails if the policy, the declared providers and the code disagree, and the browser suite records every external request.
