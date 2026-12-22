// Exports labelled notices, category positions and rule-engine answers as JSON.
import { readFileSync, writeFileSync } from "node:fs";
import { sort } from "../lib/document.ts";
import { unwrap } from "../lib/spans.ts";
// Rule engine under comparison, 3.5 by default: a copy of the frozen file.
const { analyze } = await import(process.env.ENGINE ?? "../engine.ts");
const code = {
  CONFIRMED_EXPOSURE: "C",
  POSSIBLE_EXPOSURE: "P",
  EXPLICITLY_EXCLUDED: "X",
  UNKNOWN: "U",
  CONTRADICTORY_INFORMATION: "D",
};
const [out, ...files] = process.argv.slice(2);
const root = new URL("../", import.meta.url);
const fixes = new Map(
  readFileSync(new URL("evaluation/convention-3.psv", root), "utf8")
    .trim()
    .split("\n")
    .map((l) => [l.split("|")[0], l.split("|")[1].split(":")]),
);
const rows = files.flatMap((file) => {
  const set = file.replace(/.*\/|\.psv$/g, "");
  return readFileSync(file, "utf8")
    .trimEnd()
    .split("\n")
    .map((line, i) => {
      const [lang, labels, raw] = line.split("|");
      const text = unwrap(raw.replaceAll("\\n", "\n"));
      const gold = Object.fromEntries(
        labels === "-" ? [] : labels.split(" ").map((x) => x.split(":")),
      );
      const fix = fixes.get(set + ":" + (i + 1));
      if (fix?.[1] === "-") delete gold[fix[0]];
      else if (fix) gold[fix[0]] = fix[1];
      const rules = Object.fromEntries(
        analyze(text).map((f) => [
          f.id,
          [code[f.status], f.ruleId.split("-").slice(1, -1).join("-")],
        ]),
      );
      return {
        key: set + ":" + (i + 1),
        set,
        lang,
        text,
        gold,
        spans: sort(text).reported,
        rules,
      };
    });
});
writeFileSync(out, JSON.stringify(rows));
console.log(rows.length, "notices");
