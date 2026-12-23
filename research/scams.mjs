// node research/scams.mjs FILE.psv... [--list]: how often the scam warning is right.
import { readFileSync } from "node:fs";
import { inspect } from "../lib/authenticity.ts";
import { doubt, wording } from "../lib/wording.ts";
import data from "../lib/wording-data.ts";
const files = process.argv.slice(2).filter((a) => !a.startsWith("--"));
/** Wilson interval, 95%. */
export const interval = (k, n) => {
  const z = 1.96,
    p = k / n,
    d = 1 + (z * z) / n,
    c = p + (z * z) / (2 * n),
    h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [(c - h) / d, (c + h) / d].map((x) => (100 * x).toFixed(1)).join("-");
};
for (const file of files) {
  const rows = readFileSync(file, "utf8")
    .trim()
    .split("\n")
    .map((l) => l.split("|"));
  const n = {};
  for (const [lang, label, ...rest] of rows) {
    const text = rest.join("|").replace(/\\n/g, "\n");
    const signals = inspect(text);
    const now = doubt(signals, wording(text, data)),
      before = doubt(signals, undefined);
    for (const key of [label, label + " " + lang]) {
      const c = (n[key] ??= { total: 0, likely: 0, any: 0, before: 0 });
      c.total++;
      if (now === "likely") c.likely++;
      if (now !== "none") c.any++;
      if (before === "likely") c.before++;
    }
    if (
      process.argv.includes("--list") &&
      (label === "scam" ? now === "none" : now === "likely")
    )
      console.log(lang, label, now, text.slice(0, 200).replace(/\n/g, " "));
  }
  console.log(file);
  for (const [key, c] of Object.entries(n).sort())
    console.log(
      `  ${key.padEnd(12)} warned ${c.likely}/${c.total} [${interval(c.likely, c.total)}]  warned or doubt ${c.any}/${c.total} [${interval(c.any, c.total)}]  old rules ${c.before}/${c.total}`,
    );
}
