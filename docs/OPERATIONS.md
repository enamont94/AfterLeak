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

1. The deployment is ready and matches the commit.
2. Security headers are present and the PDF worker is served as JavaScript.
3. One notice, one company search, one password check and one offline reload work.
4. CI is green for the same commit.

## Rollback

1. Fastest: in Vercel, open the last good deployment and choose **Instant Rollback**. New pushes then stop reaching production until you promote a deployment again.
2. Then fix the source: `git revert <commit>` and push. Never rewrite `main`.
3. Reload the site twice: the service worker replaces its cache on the next visit.
4. If advice was wrong or unsafe, note it in the changelog.

Saved cases stay on users' devices. A format change must keep reading version 1 files.
