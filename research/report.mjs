// node research/report.mjs OUT.md NAME=DATA.json:PREDICTIONS.json[:OLD_DATA.json:OLD_PREDICTIONS.json] ...
// Same notices, same metrics, every engine. OLD=path names a copy of the previous
// version, IDS=file the categories it knew: the comparison is made on those only.
import { readFileSync, writeFileSync } from "node:fs";
import { judge, judgeByRules } from "../lib/judge.ts";
import { sort } from "../lib/document.ts";
import { interval, measure } from "./evaluate.mjs";
const old = process.env.OLD;
const past = old
  ? {
      ...(await import(old + "/lib/judge.ts")),
      ...(await import(old + "/lib/document.ts")),
    }
  : null;
const scope = process.env.IDS
  ? new Set(JSON.parse(readFileSync(process.env.IDS, "utf8")))
  : null;
const known = { has: (id) => !scope || scope.has(id) };
const [was, now] = (process.env.VERSIONS ?? "before after").split(" ");
const [out, ...sets] = process.argv.slice(2);
const load = (f) => JSON.parse(readFileSync(f, "utf8"));
const lines = [];
const p = (x) => (x === null ? "—" : x.toFixed(1));
const decide = (rows, read, m) =>
  rows.map((r) => {
    const at = m.sort(r.text).reported;
    return m.judge(
      r.text,
      Object.entries(read[r.key]).map(([id, probabilities]) => ({
        id,
        probabilities,
        spans: at.filter((s) => s.id === id),
      })),
    );
  });
/** Is a score of 90% right nine times in ten? Automatic answers only. */
function calibration(rows, read, proposals) {
  const bins = [0.5, 0.7, 0.8, 0.9, 0.95, 1.01].map((top) => ({
    top,
    n: 0,
    ok: 0,
    sum: 0,
  }));
  const code = {
    CONFIRMED_EXPOSURE: "C",
    POSSIBLE_EXPOSURE: "P",
    EXPLICITLY_EXCLUDED: "X",
    UNKNOWN: "U",
    CONTRADICTORY_INFORMATION: "D",
  };
  rows.forEach((r, i) => {
    for (const p of proposals[i]) {
      const scores = read[r.key][p.id];
      if (!scores) continue;
      const top = Math.max(...scores);
      const bin = bins.find((b) => top < b.top);
      bin.n++;
      bin.sum += top;
      if (code[p.status] === r.gold[p.id]) bin.ok++;
    }
  });
  const total = bins.reduce((a, b) => a + b.n, 0);
  const gap = bins.reduce((a, b) => a + Math.abs(b.sum - b.ok), 0) / total;
  return { bins: bins.filter((b) => b.n), gap };
}
for (const spec of sets) {
  const [name, files] = spec.split("=");
  const [data, predictions, oldData, oldPredictions] = files.split(":");
  const rows = load(data),
    read = load(predictions);
  const model = decide(rows, read, { judge, sort });
  const engines = {
    "Rules, person confirms": rows.map((r) => judgeByRules(r.text)),
    "Precise reader, person confirms": model,
  };
  const results = Object.entries(engines).map(([k, v]) => [
    k,
    measure(rows, v),
    interval(rows, v),
  ]);
  const first = results[0][1];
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
      ([k, m]) =>
        `| ${k} | ${m.proposedFalseExclusions} | ${m.lostExposures} | ${m.automaticExposuresAssumedWrongly} | ${m.questionsPerNotice} | ${p(m.coverage)}% | ${p(m.automaticAccuracy)}% |`,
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
  for (const [k, m] of results) {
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
  const langs = [...new Set(rows.map((r) => r.lang))].sort();
  if (langs.length > 1)
    lines.push(
      "By language, micro-F1:",
      "",
      "| Engine | " + langs.join(" | ") + " |",
      "|---|" + "---:|".repeat(langs.length),
      ...Object.entries(engines).map(
        ([k, v]) =>
          `| ${k} | ${langs
            .map((l) => {
              const at = rows
                .map((_, i) => i)
                .filter((i) => rows[i].lang === l);
              const a = at.map((i) => rows[i]),
                b = at.map((i) => v[i]);
              const c = interval(a, b);
              return `${p(measure(a, b).microF1)} (${p(c[0])}–${p(c[1])}, ${a.length} notices)`;
            })
            .join(" | ")} |`,
      ),
      "",
    );
  if (past && oldData) {
    const before = load(oldData);
    const cut = (list) => list.map((l) => l.filter((p) => known.has(p.id)));
    const gold = rows.map((r) => ({
      ...r,
      gold: Object.fromEntries(
        Object.entries(r.gold).filter(([id]) => known.has(id)),
      ),
    }));
    const pairs = {
      [`Version ${was}, rules`]: before.map((r) => past.judgeByRules(r.text)),
      [`Version ${now}, rules`]: engines["Rules, person confirms"],
      [`Version ${was}, precise reader`]: decide(
        before,
        load(oldPredictions),
        past,
      ),
      [`Version ${now}, precise reader`]: model,
    };
    lines.push(
      `Compared with version ${was}${scope ? `, on the ${scope.size} categories it knew` : ""}:`,
      "",
      "| Version | Micro-F1 | 95% interval | Decision F1 | Exposures proposed as excluded | Exposures not shown | Critical recall |",
      "|---|---:|---:|---:|---:|---:|---:|",
      ...Object.entries(pairs).map(([k, v]) => {
        const b = cut(v),
          m = measure(gold, b),
          c = interval(gold, b);
        return `| ${k} | ${p(m.microF1)} | ${p(c[0])}–${p(c[1])} | ${p(m.decisionF1)} | ${m.proposedFalseExclusions} | ${m.lostExposures} | ${p(m.criticalRecall)} |`;
      }),
      "",
    );
  }
  const { bins, gap } = calibration(rows, read, model);
  lines.push(
    `Calibration of the precise reader: average gap of ${p(100 * gap)} points between its score and the share of right answers.`,
    "",
    "| Average score | Answers | Right |",
    "|---:|---:|---:|",
    ...bins.map(
      (b) =>
        `| ${p((100 * b.sum) / b.n)}% | ${b.n} | ${p((100 * b.ok) / b.n)}% |`,
    ),
    "",
  );
  const ids = Object.keys({
    ...results[0][1].category,
    ...results[1][1].category,
  }).sort();
  lines.push(
    "<details><summary>F1 by category</summary>",
    "",
    "| Category | Labels | Rules | Precise reader |",
    "|---|---:|---:|---:|",
    ...ids.map(
      (id) =>
        `| ${id} | ${rows.filter((r) => r.gold[id]).length} | ${results.map(([, m]) => p(m.category[id] ?? null)).join(" | ")} |`,
    ),
    "",
    "</details>",
    "",
  );
}
writeFileSync(out, lines.join("\n"));
console.log(
  lines
    .filter((l) => /^## |^\| (Rules|Precise|Version)|^Calib/.test(l))
    .join("\n"),
);
