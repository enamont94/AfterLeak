import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { analyze, taxonomy, taxonomyVersion } from "./engine.ts";

const dev = process.argv.includes("--dev");
const write = process.argv.includes("--write");
assert(!(dev && write), "Only publish the held-out report");
const split = dev
  ? "development"
  : ([
      "blind2",
      "development-3",
      "final-5",
      "final-4",
      "final-3",
      "final-2",
      "final",
    ].find((x) => process.argv.includes("--" + x)) ?? "held-out");
const status = {
  C: "CONFIRMED_EXPOSURE",
  P: "POSSIBLE_EXPOSURE",
  X: "EXPLICITLY_EXCLUDED",
  U: "UNKNOWN",
  D: "CONTRADICTORY_INFORMATION",
};
const ids = taxonomy.map((x) => x.id);
const langs = ["fr", "en", "mix"];
const file = (path) => fileURLToPath(new URL(path, import.meta.url));
const read = (path) => readFileSync(file(path), "utf8");
const digest = (content) => createHash("sha256").update(content).digest("hex");
const seen = new Set();
// Labels are never edited in place. Convention 3 treats an explicit correction as
// superseding the statement it corrects; the original label was "contradictory".
const legacy = process.argv.includes("--legacy-labels");
const overrides = new Map(
  read("evaluation/convention-3.psv")
    .trim()
    .split("\n")
    .map((line) => line.split("|"))
    .map(([key, label]) => [key, label.split(":")]),
);
function parse(set) {
  const path = "evaluation/" + set + ".psv";
  const data = read(path);
  assert(
    read("evaluation/SHA256SUMS")
      .trim()
      .split("\n")
      .includes(digest(data) + "  " + path),
    "Corpus digest changed: " + set,
  );
  return data
    .trimEnd()
    .split("\n")
    .map((line, i) => {
      const [language, label, text, ...tail] = line.split("|");
      const key = set + ":" + (i + 1);
      assert(!tail.length && text && langs.includes(language), key);
      const normalized = text
        .normalize("NFKC")
        .toLowerCase()
        .replace(/\s+/gu, " ")
        .trim();
      assert(!seen.has(normalized), "Duplicate " + key);
      seen.add(normalized);
      const gold = new Map();
      if (label !== "-")
        for (const entry of label.split(" ")) {
          const [id, code, ...extra] = entry.split(":");
          assert(
            !extra.length &&
              ids.includes(id) &&
              Object.hasOwn(status, code) &&
              !gold.has(id),
            key + " " + entry,
          );
          gold.set(id, status[code]);
        }
      if (!legacy && overrides.has(key)) {
        const [id, code] = overrides.get(key);
        assert(gold.has(id), key);
        if (code === "-") gold.delete(id);
        else gold.set(id, status[code]);
      }
      return { key, language, gold, text: text.replaceAll("\\n", "\n") };
    });
}
const datasets = {
  development: parse("development"),
  blind2: parse("blind2"),
  "development-3": parse("development-3"),
  final: existsSync(file("evaluation/final.psv")) ? parse("final") : [],
  "final-2": parse("final-2"),
  "final-3": parse("final-3"),
  "final-4": parse("final-4"),
  "final-5": parse("final-5"),
  "held-out": parse("held-out"),
};
const dated = split !== "final-5";
const cases = datasets[split].map((item) => {
  const matches = analyze(item.text);
  const actual = new Map();
  for (const { id: found, status: s } of matches) {
    // Corpora labelled before 3.4 have one card category and no intimate one.
    const id = dated && found === "cardpartial" ? "card" : found;
    if (dated && (found === "intimate" || actual.has(id))) continue;
    assert(
      ids.includes(id) && Object.values(status).includes(s) && !actual.has(id),
      item.key + " invalid prediction " + id,
    );
    actual.set(id, s);
  }
  return { ...item, actual };
});
const entries = (m) =>
  [...m]
    .map(([id, s]) => id + "=" + s)
    .sort()
    .join(", ");
const errors = cases.filter((x) => entries(x.gold) !== entries(x.actual));
const pct = (num, den) => (den ? ((num / den) * 100).toFixed(2) + "%" : "—");
function score(subset, filter = () => true, categoryOnly = false) {
  let tp = 0,
    fp = 0,
    fn = 0;
  for (const { gold, actual } of subset) {
    for (const [id, s] of gold) {
      if (!filter(id, s)) continue;
      if (actual.has(id) && (categoryOnly || actual.get(id) === s)) tp++;
      else fn++;
    }
    for (const [id, s] of actual) {
      if (
        filter(id, s) &&
        (!gold.has(id) || (!categoryOnly && gold.get(id) !== s))
      )
        fp++;
    }
  }
  return [
    tp + fn,
    tp,
    fp,
    fn,
    pct(tp, tp + fp),
    pct(tp, tp + fn),
    pct(2 * tp, 2 * tp + fp + fn),
  ];
}
const flagged = cases.filter((x) =>
  [...x.gold].some(
    ([id, s]) =>
      [status.X, status.U, status.D].includes(s) &&
      x.actual.get(id) === status.C,
  ),
);
const overExcluded = cases.filter((x) =>
  [...x.gold].some(
    ([id, s]) =>
      [status.C, status.P].includes(s) && x.actual.get(id) === status.X,
  ),
);
const negatives = cases.filter((x) => !x.gold.size);
const lines = [
  "# Benchmark · " + split,
  "",
  "Generated by `node benchmark.mjs --" +
    split +
    " --write`. Protocol, provenance and limits: [VALIDATION_REPORT.md](VALIDATION_REPORT.md). All notices are synthetic and written by AI agents.",
  "",
  "## " + split + " results",
  "",
  "Taxonomy " +
    taxonomyVersion +
    " · " +
    cases.length +
    " notices · " +
    (cases.length - errors.length) +
    " exact matches (" +
    pct(cases.length - errors.length, cases.length) +
    ").",
  "",
  "Corpus SHA-256, verified at run time",
  "",
  "```text",
  read("evaluation/SHA256SUMS").trimEnd(),
  "```",
  "",
  "Engine and taxonomy SHA-256 (concatenated source) `" +
    digest(read("engine.ts") + read("taxonomy.ts")) +
    "`.",
  "",
  "| Slice | Expected | TP | FP | FN | Precision | Recall | F1 |",
  "|---|---:|---:|---:|---:|---:|---:|---:|",
];
function row(name, metrics) {
  lines.push("| " + [name, ...metrics].join(" | ") + " |");
}
row("Exact pairs", score(cases));
row(
  "Category only",
  score(cases, () => true, true),
);
for (const l of langs) {
  const group = cases.filter((c) => c.language === l);
  row(l + " (" + group.length + " notices)", score(group));
}
for (const s of Object.values(status))
  row(
    s,
    score(cases, (_, v) => v === s),
  );
const f1s = ids
  .map((id) => score(cases, (i) => i === id))
  .filter(([support]) => support)
  .map(([, tp, fp, fn]) => (2 * tp) / (2 * tp + fp + fn));
lines.push(
  "",
  "Macro-F1 over " +
    f1s.length +
    " categories present: **" +
    pct(
      f1s.reduce((a, x) => a + x, 0),
      f1s.length,
    ) +
    "**.",
  "",
  "| Category | Expected | TP | FP | FN | Precision | Recall | F1 |",
  "|---|---:|---:|---:|---:|---:|---:|---:|",
);
for (const id of ids)
  row(
    id,
    score(cases, (i) => i === id),
  );
lines.push(
  "",
  "## Safety checks",
  "",
  "These are counts of notices, not labels. An unmatched category will affect recall and is not included in the second count.",
  "",
  "- Excluded, unknown or contradictory reference described as confirmed by the matcher: " +
    flagged.length +
    " notices.",
  "- Confirmed or possible reference described as explicitly excluded by the matcher: " +
    overExcluded.length +
    " notices.",
  "- No-category notices with at least one unexpected detection: " +
    negatives.filter((x) => x.actual.size).length +
    " of " +
    negatives.length +
    ".",
);
const report = lines.join("\n") + "\n";
if (write)
  writeFileSync(
    file(
      "docs/history/" +
        ({
          "held-out": "REGRESSION",
          blind2: "REGRESSION2",
          "development-3": "REGRESSION3",
          "final-2": "FINAL_BENCHMARK_2",
          "final-3": "FINAL_BENCHMARK_3",
          "final-4": "FINAL_BENCHMARK_4",
          "final-5": "FINAL_BENCHMARK_5",
        }[split] ?? "FINAL_BENCHMARK") +
        ".md",
    ),
    report,
  );
console.log(report);
if (process.argv.includes("--errors"))
  for (const item of errors)
    console.log(item.key, entries(item.gold), "->", entries(item.actual));
