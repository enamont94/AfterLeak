// Learns the weights of lib/arbiter.ts from labelled notices.
//   node research/arbiter.mjs out.ts notices.psv…
// Several copies may read the notices at once: PART=0/3 writes clues to a file.
import { readFileSync, writeFileSync } from "node:fs";
import { analyze } from "../engine.ts";
import { clues, order } from "../lib/arbiter.ts";
import { report } from "../lib/document.ts";
import { unwrap } from "../lib/spans.ts";

export function read(file) {
  const set = file.replace(/.*\/|\.psv$/g, "");
  return readFileSync(file, "utf8")
    .trimEnd()
    .split("\n")
    .map((line, i) => {
      const [lang, labels, ...raw] = line.split("|");
      return {
        key: set + ":" + (i + 1),
        set,
        lang,
        text: unwrap(raw.join("|").replaceAll("\\n", "\n")),
        gold: Object.fromEntries(
          labels === "-" ? [] : labels.split(" ").map((x) => x.split(":")),
        ),
      };
    });
}
export const withClues = (row) => ({
  ...row,
  items: clues(
    row.text,
    new Map(analyze(report(row.text)).map((f) => [f.id, f])),
  ),
});

/** Softmax regression, AdaGrad, a fifth of the clues hidden at each step. */
export function learn(
  rows,
  {
    min = 5,
    keep = 6000,
    epochs = 8,
    rate = 0.15,
    real = 3,
    hide = 0.2,
    hideRule = 0.5,
  } = {},
) {
  // A clue must come from several notices: no name of a single organisation.
  const seen = new Map();
  for (const row of rows)
    for (const clue of new Set(row.items.flatMap((x) => x.clues)))
      seen.set(clue, (seen.get(clue) ?? 0) + 1);
  const index = new Map();
  for (const [clue, n] of seen) if (n >= min) index.set(clue, index.size);
  // The rules were tuned on some of these notices: hiding their answer more
  // often keeps the weights from trusting them beyond what they are worth.
  const rule = new Set(
    [...index].filter(([c]) => /^Rr?s?:/.test(c)).map(([, v]) => v),
  );
  const classes = order.length;
  const examples = rows.flatMap((row) =>
    row.items.map((item) => ({
      on: item.clues.map((c) => index.get(c)).filter((i) => i !== undefined),
      answer: order.indexOf(row.gold[item.id] ?? "-"),
      weight: row.set.startsWith("real") ? real : 1,
    })),
  );
  let seed = 7;
  const next = () =>
    (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const weights = new Float32Array(index.size * classes);
  const past = new Float32Array(weights.length).fill(1e-2);
  const bias = new Float32Array(classes);
  const pastBias = new Float32Array(classes).fill(1e-2);
  for (let epoch = 0; epoch < epochs; epoch++) {
    for (let i = examples.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [examples[i], examples[j]] = [examples[j], examples[i]];
    }
    for (const { on: all, answer, weight } of examples) {
      const on = all.filter((v) => next() > (rule.has(v) ? hideRule : hide));
      const scale = 4 / Math.sqrt(on.length + 1);
      const sums = Array.from(bias);
      for (const v of on)
        for (let k = 0; k < classes; k++)
          sums[k] += weights[v * classes + k] * scale;
      const top = Math.max(...sums);
      const raised = sums.map((x) => Math.exp(x - top));
      const total = raised.reduce((a, b) => a + b);
      for (let k = 0; k < classes; k++) {
        const slope = (raised[k] / total - (k === answer ? 1 : 0)) * weight;
        if (Math.abs(slope) < 1e-4) continue;
        pastBias[k] += slope * slope;
        bias[k] -= (rate * slope) / Math.sqrt(pastBias[k]);
        for (const v of on) {
          const q = v * classes + k;
          const step = slope * scale + 1e-5 * weights[q];
          past[q] += step * step;
          weights[q] -= (rate * step) / Math.sqrt(past[q]);
        }
      }
    }
  }
  const size = (v) => {
    let m = 0;
    for (let k = 0; k < classes; k++)
      m = Math.max(m, Math.abs(weights[v * classes + k]));
    return m;
  };
  const kept = [...index]
    .map(([clue, v]) => ({ clue, v, m: size(v) }))
    .sort((a, b) => b.m - a.m)
    .slice(0, keep)
    .sort((a, b) => (a.clue < b.clue ? -1 : 1));
  const step = Math.max(...kept.map((x) => x.m)) / 127;
  const bytes = new Int8Array(kept.length * classes);
  kept.forEach(({ v }, i) => {
    for (let k = 0; k < classes; k++)
      bytes[i * classes + k] = Math.round(weights[v * classes + k] / step);
  });
  return {
    step: +step.toPrecision(6),
    bias: Array.from(bias, (x) => +x.toFixed(4)),
    clues: kept.map((x) => x.clue).join("\n"),
    weights: Buffer.from(bytes.buffer).toString("base64"),
  };
}
if (process.argv[1]?.endsWith("arbiter.mjs")) {
  const [out, ...files] = process.argv.slice(2);
  const [part, parts] = (process.env.PART ?? "").split("/").map(Number);
  if (parts) {
    const rows = files.flatMap(read).filter((_, i) => i % parts === part);
    writeFileSync(out, JSON.stringify(rows.map(withClues)));
    console.log(rows.length, "notices");
  } else {
    const rows = files.flatMap((f) =>
      f.endsWith(".json")
        ? JSON.parse(readFileSync(f, "utf8"))
        : read(f).map(withClues),
    );
    writeFileSync(
      out,
      "// Written by research/arbiter.mjs. Do not edit by hand.\nexport default " +
        JSON.stringify(learn(rows)) +
        ";\n",
    );
    console.log(rows.length, "notices");
  }
}
