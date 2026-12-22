import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

// Cache only application files, never caller-provided URLs, user input or reports.
const lazy = readdirSync("dist/assets")
  .filter((f) => /^pdf.*\.m?js$/.test(f))
  .map((f) => "assets/" + f)
  .sort();
const files = [
  "index.html",
  "favicon.svg",
  "favicon.ico",
  "site.webmanifest",
  ...readdirSync("dist").filter((f) => /^icon-\d+\.png$/.test(f)),
  ...readdirSync("dist/assets")
    .filter((f) => /\.(?:js|css|woff2|svg|png)$/.test(f) && !/^pdf/.test(f))
    .map((f) => "assets/" + f),
].sort();

const version = createHash("sha256").update(
  readFileSync(new URL(import.meta.url)),
);
for (const file of [...files, ...lazy]) {
  version.update(file).update(readFileSync("dist/" + file));
}

// A new version waits for old tabs to close so an active review is never
// interrupted. Keep the prior cache until installation actually succeeds.
writeFileSync(
  "dist/sw.js",
  `
const scope = self.registration.scope;
const prefix = "afterleak-" + scope + "-";
const name = prefix + "${version.digest("hex").slice(0, 20)}";
const files = new Set(${JSON.stringify(files)}.map(path => new URL(path, scope).href));
// The PDF reader is large: it is cached the first time someone uses it.
const lazy = new Set(${JSON.stringify(lazy)}.map(path => new URL(path, scope).href));
self.oninstall = event => event.waitUntil(
  caches.open(name).then(cache => cache.addAll(
    Array.from(files, url => new Request(url, {cache:"reload", credentials:"omit"}))
  ))
);
self.onactivate = event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== name)
    .map(key => caches.delete(key))
  )).then(() => self.clients.claim())
);
self.onfetch = event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") url.search = "";
  url.hash = "";
  const key = url.href === scope ? new URL("index.html", scope).href : url.href;
  if (lazy.has(key)) {
    event.respondWith(caches.open(name).then(async cache => {
      const hit = await cache.match(key);
      if (hit) return hit;
      const response = await fetch(key, {credentials:"omit"});
      if (response.ok) await cache.put(key, response.clone());
      return response;
    }));
    return;
  }
  if (!files.has(key)) return;
  event.respondWith(caches.open(name).then(cache => cache.match(key))
    .catch(() => undefined).then(hit => hit || fetch(request)));
};
`,
);
