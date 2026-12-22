// node research/report.mjs OUT.md NAME=DATA.json:PREDICTIONS.json ...
// Same notices, same metrics, every engine. ENGINE=path names the frozen rules.
import { readFileSync, writeFileSync } from "node:fs";
import { judge, judgeByRules } from "../lib/judge.ts";
import { sort } from "../lib/document.ts";
import { interval, measure } from "./evaluate.mjs";
const { analyze } = await import(process.env.ENGINE ?? "../engine.ts");
const [out, ...sets] = process.argv.slice(2);
const load = (f) => JSON.parse(readFileSync(f, "utf8"));
const lines = [];
const p = (x) => (x === null ? "—" : x.toFixed(1));
for (const spec of sets) {
  const [name, files] = spec.split("=");
  const [data, predictions] = files.split(":");
  const rows = load(data),
    read = load(predictions);
  const model = rows.map((r) => {
    const at = sort(r.text).reported;
    return judge(
      r.text,
      Object.entries(read[r.key]).map(([id, probabilities]) => ({
        id,
        probabilities,
        spans: at.filter((s) => s.id === id),
      })),
    );
  });
  const engines = {
    "A. Rules 3.5, frozen": rows.map((r) => analyze(r.text)),
    "B. Rules + document split": rows.map((r) => judgeByRules(r.text)),
    "C. Local model + document split": model,
  };
  const results = Object.entries(engines).map(([k, v]) => [
    k,
    measure(rows, v),
    interval(rows, v),
  ]);
  const [, first] = results[0];
  lines.push(
    `## ${name}`,
    "",
    `${rows.length} notices, ${first.labels} labels, ${first.realExposures} exposures declared or possible.`,
    "",
    "| Engine | Micro-F1 | 95% interval | Precision | Recall | Macro-F1, statuses | Macro-F1, categories | Decision F1 | Exposure F1 | Notices fully right |",
    "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
    ...results.map(
      ([k, m, i]) =>
        `| ${k} | **${m.microF1.toFixed(2)}** | ${p(i[0])}–${p(i[1])} | ${p(m.precision)} | ${p(m.recall)} | ${p(m.macroF1Status)} | ${p(m.macroF1Category)} | ${p(m.decisionF1)} | ${p(m.exposureF1)} | ${p(m.noticesFullyRight)} |`,
    ),
    "",
    "| Engine | Exposures proposed as excluded | Exposures not shown | Wrongly assumed exposures | Questions per notice | Decided without a question | Right when decided alone |",
    "|---|---:|---:|---:|---:|---:|---:|",
    ...results.map(
      ([k, m], i) =>
        `| ${i ? k + ", person confirms (E)" : k + ", no question"} | ${m.proposedFalseExclusions}${i ? "" : " (accepted)"} | ${m.lostExposures} | ${m.automaticExposuresAssumedWrongly} | ${i ? m.questionsPerNotice : 0} | ${i ? p(m.coverage) + "%" : "100%"} | ${p(i ? m.automaticAccuracy : m.precision)}% |`,
    ),
    "",
    "F1 by status:",
    "",
    "| Engine | Reported | Possible | Excluded | No claim | Contradictory |",
    "|---|---:|---:|---:|---:|---:|",
    ...results.map(
      ([k, m]) =>
        `| ${k} | ${[..."CPXUD"].map((s) => p(m.status[s])).join(" | ")} |`,
    ),
    "",
  );
  for (const [k, m] of results.slice(1)) {
    lines.push(
      `Confusion, ${k} (rows: label; columns: answer):`,
      "",
      "| | " + [..."CPXUD-"].join(" | ") + " |",
      "|---|" + "---:|".repeat(6),
      ...[..."CPXUD-"].map(
        (g) =>
          `| **${g}** | ${[..."CPXUD-"].map((a) => (g === "-" && a === "-" ? "" : m.table[g][a])).join(" | ")} |`,
      ),
      "",
    );
  }
  const ids = Object.keys({
    ...results[1][1].category,
    ...results[2][1].category,
  }).sort();
  lines.push(
    "<details><summary>F1 by category</summary>",
    "",
    "| Category | A | B | C |",
    "|---|---:|---:|---:|",
    ...ids.map(
      (id) =>
        `| ${id} | ${results.map(([, m]) => p(m.category[id] ?? null)).join(" | ")} |`,
    ),
    "",
    "</details>",
    "",
  );
}
writeFileSync(out, lines.join("\n"));
console.log(lines.filter((l) => /^## |^\| [ABC]\./.test(l)).join("\n"));
