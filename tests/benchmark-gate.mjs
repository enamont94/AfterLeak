// Regression gate: exact-match rate per corpus must not fall more than
// 2 points below the rates measured on 2026-12-26 (without the optional
// reader). This run used to print the rates and never fail. Floors are lowered only
// with a documented reason, never to make a red run green.
import { execFileSync } from "node:child_process";
const floors = {
  dev: 96.0,
  blind2: 94.25,
  "development-3": 92.05,
  final: 63.63,
  "final-2": 73.0,
  "final-3": 59.67,
  "final-4": 57.17,
};
let failed = false;
for (const [split, floor] of Object.entries(floors)) {
  const out = execFileSync("node", ["benchmark.mjs", "--" + split], {
    encoding: "utf8",
  });
  const match = out.match(/exact matches \(([\d.]+)%\)/);
  if (!match) {
    console.error(`${split}: no exact-match rate in benchmark output`);
    failed = true;
    continue;
  }
  const rate = Number(match[1]);
  const ok = rate >= floor;
  console.log(`${split}: ${rate}% (floor ${floor}%) ${ok ? "ok" : "FAIL"}`);
  if (!ok) failed = true;
}
process.exit(failed ? 1 : 0);
