import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

// Cache only application files, never caller-provided URLs, user input or reports.
const lazy = readdirSync("dist/assets")
  .filter((f) => /^pdf.*\.m?js$/.test(f))
  .map((f) => "assets/" + f)
  .sort();
// The reader (model, vocabulary, WebAssembly runtime) is only downloaded on
// request. Its cache survives updates of the application that do not change it.
const reader = [
  ...readdirSync("dist/assets")
    .filter((f) => /\.wasm$/.test(f))
    .map((f) => "assets/" + f),
  ...["encoder.onnx", "head.onnx", "vocab.json"].map((f) => "reader/" + f),
];
const model = createHash("sha256");
for (const file of reader) model.update(readFileSync("dist/" + file));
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

// The licences of the code we ship ask for their notice to travel with it.
const shipped = [
  "react",
  "react-dom",
  "scheduler",
  "pdfjs-dist",
  "onnxruntime-web",
  "onnxruntime-common",
  "flatbuffers",
  "guid-typescript",
  "long",
  "platform",
  "protobufjs",
];
writeFileSync(
  "dist/THIRD_PARTY_NOTICES.txt",
  "AfterLeak includes the following components.\n\n" +
    shipped
      .map((name) => {
        const folder = "node_modules/" + name;
        const { version, license, author } = JSON.parse(
          readFileSync(folder + "/package.json"),
        );
        const file = readdirSync(folder).find((f) => /^licen[cs]e/i.test(f));
        const by = typeof author === "object" ? author.name : author;
        // Some packages name their licence without shipping its text.
        return `== ${name} ${version} (${license})\n${
          file
            ? readFileSync(folder + "/" + file, "utf8").trim()
            : `Copyright (c) ${/^onnx/.test(name) ? "Microsoft Corporation" : by}\nLicence text: https://spdx.org/licenses/${license}.html`
        }\n`;
      })
      .join("\n") +
    "\nThe optional reader’s origin and licence are described in docs/MODEL_CARD.md\nof https://github.com/enamont94/AfterLeak.\n",
);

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
const readerName = prefix + "reader-${model.digest("hex").slice(0, 20)}";
const reader = new Set(${JSON.stringify(reader)}.map(path => new URL(path, scope).href));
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
    .filter(key => key.startsWith(prefix) && key !== name && key !== readerName)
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
  if (lazy.has(key) || reader.has(key)) {
    event.respondWith(caches.open(reader.has(key) ? readerName : name).then(async cache => {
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
