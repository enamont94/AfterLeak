# Release and rollback

`main` deploys to production on Vercel.

## Before pushing

```sh
npm ci --ignore-scripts
npx tsc --noEmit
npm test
npm run build && npm run e2e
npm audit
```

Check the PDF and the mobile screens with `ARTIFACTS=out npm run e2e`.

## After deployment

Vercel may show automated browsers a security check. Do not work around it: compare the served files with a local build of the same commit, then do this by hand. Ten minutes on a computer, then again on a phone.

| #   | Do                                                                                            | Expect                                                                            |
| --- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1   | Open the site with the browser's network panel visible                                        | Requests to the site only; no console error                                       |
| 2   | Look at the headers of the first request                                                      | `Content-Security-Policy` as in `vercel.json`, `X-Frame-Options: DENY`, `nosniff` |
| 3   | Paste "Votre IBAN a été volé. Votre carte n’est pas concernée."                               | IBAN reported, card "to confirm"                                                  |
| 4   | Download the precise reader, then review                                                      | Progress bar, four files from the site, result in a few seconds                   |
| 5   | Import a PDF, an EML and a TXT file, all fictional                                            | Text appears; a scan gives a clear message                                        |
| 6   | "Has my data leaked?": search "Adobe"                                                         | One request to `haveibeenpwned.com`; the name typed is not in it                  |
| 7   | Check the password `password`                                                                 | One request to `api.pwnedpasswords.com/range/5BAA6`; the password is not in it    |
| 8   | Create a plan, print it to PDF, save an encrypted case, reload, reopen it                     | Everything comes back; a wrong passphrase is refused                              |
| 9   | Switch to airplane mode, reload, redo step 3 with the reader                                  | Works                                                                             |
| 10  | "Clear all", then reload                                                                      | Nothing left in local storage except the language                                 |
| 11  | Redo 3, 4 and 8 with the keyboard only, then with a screen reader (VoiceOver, NVDA, TalkBack) | Every step can be reached and is announced                                        |

Record date, commit, device, browser and each result. CI must be green for the same commit.

## Rollback

1. Fastest: in Vercel, open the last good deployment and choose **Instant Rollback**. New pushes then stop reaching production until you promote a deployment again.
2. Then fix the source: `git revert <commit>` and push. Never rewrite `main`.
3. Reload the site twice: the service worker replaces its cache on the next visit.
4. If advice was wrong or unsafe, note it in the changelog.

Saved cases stay on users' devices. A format change must keep reading version 1 files.
