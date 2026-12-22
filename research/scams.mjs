// node research/scams.mjs FILE.psv [--list]: how often the scam warning is right.
import { readFileSync } from "node:fs";
import { inspect } from "../lib/authenticity.ts";
const rows = readFileSync(process.argv[2], "utf8")
  .trim()
  .split("\n")
  .map((l) => l.split("|"));
const n = { scam: [0, 0], genuine: [0, 0] };
for (const [lang, label, ...rest] of rows) {
  const signals = inspect(rest.join("|").replace(/\\n/g, "\n"));
  const flagged = signals.some((s) => s.severity === "warning");
  n[label][1]++;
  if (flagged) n[label][0]++;
  if (process.argv.includes("--list") && flagged !== (label === "scam"))
    console.log(
      lang,
      label,
      signals.map((s) => s.id).join(","),
      rest.join("|").slice(0, 160),
    );
}
console.log(
  `scams flagged ${n.scam[0]}/${n.scam[1]}, genuine notices flagged by mistake ${n.genuine[0]}/${n.genuine[1]}`,
);
