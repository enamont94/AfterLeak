import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const files = [
  "./",
  "./index.html",
  ...readdirSync("public")
    .filter((f) => f !== "share.png")
    .map((f) => "./" + f),
  ...readdirSync("dist/assets").map((f) => "./assets/" + f),
];
const version = createHash("sha256")
  .update(readFileSync("dist/index.html"))
  .update(
    files
      .slice(2)
      .map((f) =>
        createHash("sha256")
          .update(readFileSync("dist/" + f))
          .digest("hex"),
      )
      .join(""),
  )
  .digest("hex")
  .slice(0, 16);
writeFileSync(
  "dist/sw.js",
  `
const prefix='afterleak-'+self.registration.scope+'-'
const name=prefix+'${version}'
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(${JSON.stringify(files)})))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
if(e.request.method==='GET')e.respondWith(caches.open(name).then(c=>c.match(e.request)).then(hit=>hit||fetch(e.request)))
}
`,
);
