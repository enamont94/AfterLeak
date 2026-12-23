// Checks what is really published: node tests/artifacts.mjs (after a build).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root));
const files = readdirSync(new URL("dist", root), { recursive: true }).filter(
  (f) => statSync(new URL("dist/" + f, root)).isFile(),
);
// Nothing unexpected, no source map, no secret.
for (const f of files) {
  assert.match(
    f,
    /\.(?:html|js|mjs|css|svg|ico|png|json|onnx|wasm|webmanifest|txt|xml|md)$|LICENSE|NOTICE/,
    f,
  );
  if (!/\.(?:js|mjs|css|html|json)$/.test(f)) continue;
  const text = read("dist/" + f).toString();
  assert.doesNotMatch(text, /sourceMappingURL=(?!data)[\w.-]+\.map/, f);
  assert.doesNotMatch(
    text,
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY|gh[pousr]_\w{30}|github_pat_\w{20}|AKIA[0-9A-Z]{16}|sk-[a-zA-Z0-9]{32}|hibp-api-key["']?\s*[:=]\s*["'][0-9a-f]{32}/,
    f,
  );
}
// The page only loads its own files, under the strict policy.
const page = read("dist/index.html").toString();
assert.doesNotMatch(page, /(?:src|href)="https?:\/\/(?!github\.com|afterleak)/);
assert.doesNotMatch(page, /<script(?![^>]*src=)/);
const policy = JSON.parse(read("vercel.json")).headers[0].headers.find(
  (h) => h.key === "Content-Security-Policy",
).value;
assert.doesNotMatch(policy, /unsafe-inline|'unsafe-eval'|\*|data:|http:/);
assert.match(policy, /default-src 'self'/);
assert.match(
  policy,
  /connect-src 'self' https:\/\/haveibeenpwned\.com https:\/\/api\.pwnedpasswords\.com;/,
);
// The model served is the one declared in the source.
const declared = read("reader-files.ts").toString();
for (const f of ["encoder.onnx", "head.onnx", "vocab.json"])
  assert.ok(
    declared.includes(
      createHash("sha256")
        .update(read("dist/reader/" + f))
        .digest("hex"),
    ),
    f,
  );
// Budget for the first visit, compressed.
const first = [
  ...page.matchAll(/(?:src|href)="\.?\/?(assets\/[^"]+\.(?:js|css))"/g),
].map((m) => m[1]);
const weight = first.reduce(
  (n, f) => n + gzipSync(read("dist/" + f)).length,
  0,
);
assert.ok(first.length && weight < 230_000, "first visit " + weight);
// Licences of everything shipped or used to build.
const allowed =
  /^(?:MIT|MIT-0|ISC|Apache-2\.0|BSD-[23]-Clause|0BSD|CC0-1\.0|BlueOak-1\.0\.0|Python-2\.0|MPL-2\.0|CC-BY-4\.0|\(MIT OR [\w.-]+\))$/;
const lock = JSON.parse(read("package-lock.json")).packages;
let shipped = 0;
for (const [name, { license, dev }] of Object.entries(lock)) {
  if (!name) continue;
  assert.match(license ?? "missing", allowed, name);
  // Copyleft, even weak, stays among the development tools.
  if (!dev) {
    shipped++;
    assert.match(
      license,
      /^(?:MIT|ISC|Apache-2\.0|BSD-[23]-Clause|0BSD)$/,
      name,
    );
  }
}
console.log(
  `${files.length} files checked, first visit ${Math.round(weight / 1000)} kB, ${shipped} shipped dependencies with compatible licences`,
);
