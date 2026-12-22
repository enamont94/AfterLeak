import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { breaches, passwords } from "../providers/index.ts";
const root = new URL("../", import.meta.url);
const read = (f) => readFileSync(new URL(f, root), "utf8");
const list = (dir) =>
  readdirSync(new URL(dir, root))
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => dir + f);
const sources = [...list("./"), ...list("lib/"), ...list("providers/")];
const origins = [breaches.origin, passwords.origin].sort();
const connect = (csp) =>
  /connect-src ([^;"]+)/
    .exec(csp)[1]
    .split(" ")
    .filter((x) => x !== "'self'")
    .sort();
test("CSP allows exactly the declared provider origins", () => {
  assert.deepEqual(connect(read("index.html")), origins);
  assert.deepEqual(connect(read("vercel.json")), origins);
  // Only the worker needs WebAssembly: it follows the header, while the page
  // must satisfy both policies and therefore stays without it.
  assert.match(read("index.html"), /script-src 'self'[;"]/);
  assert.match(read("vercel.json"), /script-src 'self' 'wasm-unsafe-eval'[;"]/);
  for (const f of ["index.html", "vercel.json"])
    assert.match(read(f), /style-src 'self'[;"]/);
});
test("one module talks to providers, one downloads the reader from this site", () => {
  const users = sources.filter((f) =>
    /\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/.test(read(f)),
  );
  assert.deepEqual(users.sort(), ["./reader.worker.ts", "providers/http.ts"]);
  const worker = read("reader.worker.ts");
  assert.doesNotMatch(worker, /https?:|method:|body:/);
});
test("no raw HTML sink, dynamic code or telemetry", () => {
  for (const f of sources)
    assert.doesNotMatch(
      read(f),
      /dangerouslySetInnerHTML|innerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function|console\.log|gtag\(|posthog|sentry\./,
      f,
    );
});
test("local storage holds the language and an encrypted case only", () => {
  const writes = sources.flatMap((f) =>
    [
      ...read(f).matchAll(/localStorage\s*\.setItem\(\s*([^,]+),\s*([^)]+)\)/g),
    ].map((m) => [m[1], m[2].trim()]),
  );
  assert.deepEqual(writes.sort(), [
    ['"afterleak.language"', "next"],
    ["storageKey", "sealed"],
  ]);
  for (const f of sources)
    assert.doesNotMatch(read(f), /sessionStorage|indexedDB|document\.cookie/);
});
test("build variables are read one by one, never published as a whole", () => {
  for (const file of ["main.tsx", "providers/index.ts"])
    assert.doesNotMatch(
      readFileSync(new URL(file, root), "utf8"),
      /import\.meta(?! ?\.env\??\.[A-Z])/,
      file,
    );
});
test("no inline style needs a weaker policy", () => {
  assert.doesNotMatch(read("index.html"), /<style|\sstyle=/);
});

test("only the development server lifts the page policy", async () => {
  const { default: config } = await import("../vite.config.ts");
  const [plugin] = config.plugins;
  const { handler } = plugin.transformIndexHtml;
  const page = read("index.html");
  assert.equal(plugin.apply, "serve");
  assert.equal(handler(page, {}), page);
  assert.doesNotMatch(handler(page, { server: {} }), /Content-Security-Policy/);
});
