import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { analyze, taxonomy, taxonomyVersion } from "./engine.ts";

const dev = process.argv.includes("--dev");
const write = process.argv.includes("--write");
assert(!(dev && write), "Only publish the held-out report");
const split = dev ? "development" : process.argv.includes("--blind2") ? "blind2" : "held-out";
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
      return { key, language, gold, text: text.replaceAll("\\n", "\n") };
    });
}
const datasets = {
  development: parse("development"),
  blind2: parse("blind2"),
  "held-out": parse("held-out"),
};
const cases = datasets[split].map((item) => {
  const matches = analyze(item.text);
  const actual = new Map();
  for (const { id, status: s } of matches) {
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
  split==="blind2"?"# Second blind evaluation":"# Regression only · data previously inspected",
  "",
  "Run `node benchmark.mjs` (regression) or `node benchmark.mjs --blind2` (second set) with Node.js 24 from the repository root. Add `--errors` for case IDs and disagreements, `--dev` for the development split or `--write` to refresh this report. Inputs are validated against evaluation/SHA256SUMS and checked for exact normalized duplicate text.",
  "",
  "## Evaluation design",
  "",
  "An additional 80 synthetic records were independently drafted by another AI agent from taxonomy IDs and the labeling protocol without inspecting code, previous cases or predictions. The second sample was frozen before evaluation. It is not a user study. The original 308 individually authored synthetic records include 100 development examples (including acceptance cases and app examples) and 208 separately authored evaluation examples. Labels were frozen before scoring. The evaluation examples include original wording, indirect statements, short fragments, lists, eight longer notices, mixed-language updates, generic reminders and notices with no matching data. No machine-generated permutations were counted as additional evidence. They are fictional, AI-authored and deliberately challenging. They do not measure real-world prevalence or independent human validation. Once public, the evaluation split should be considered regression data for further tuning. Freeze a new blind set before making performance claims.",
  "",
  "Each PSV record is language | space-separated id:code labels | notice. A dash means no relevant category. Literal backslash-n denotes a line break. C means the notice asserts exposure, P possible, X explicitly excluded, U mentioned without a clear exposure assertion, D contradictory statements. Labels describe the notice only. Attribute labels follow semantic targets, so a password hash alone does not label a plaintext password. Some ambiguous annotations warrant independent review.",
  "",
  "Primary metrics are micro-averaged across all document-category-status triples. A wrong status counts once as a false positive and once as a false negative. Category-only scoring ignores status. Support counts expected labels. Dashes indicate undefined ratios. Empty cases count in exact document agreement and can contribute false positives. Small category samples make individual percentages unstable.",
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
if (write) writeFileSync(file(split==="blind2"?"docs/BLIND2.md":"docs/REGRESSION.md"), report);
console.log(report);
if (process.argv.includes("--errors"))
  for (const item of errors)
    console.log(item.key, entries(item.gold), "->", entries(item.actual));
