// node research/evaluate.mjs DATA.json PREDICTIONS.json|rules [--json]
// Scores the proposals exactly as the application makes them.
import { critical } from "../lib/critical.ts";
import { readFileSync } from "node:fs";
import { judge, judgeByRules } from "../lib/judge.ts";
import { sort } from "../lib/document.ts";
const names = {
  C: "CONFIRMED_EXPOSURE",
  P: "POSSIBLE_EXPOSURE",
  X: "EXPLICITLY_EXCLUDED",
  U: "UNKNOWN",
  D: "CONTRADICTORY_INFORMATION",
};
const codes = Object.fromEntries(Object.entries(names).map(([k, v]) => [v, k]));
const [data, source] = process.argv.slice(2);
const pct = (a, b) => (b ? Math.round((10000 * a) / b) / 100 : null);
const exposed = (c) => c === "C" || c === "P" || c === "D";
/** Items whose loss exposes money, accounts, identity or health at once. */
export { critical };
export function measure(rows, proposals) {
  const order = "CPXUD-";
  const m = { notices: rows.length, labels: 0 };
  const table = Object.fromEntries(
    [...order].map((g) => [
      g,
      Object.fromEntries([...order].map((a) => [a, 0])),
    ]),
  );
  const ids = {};
  const n = {
    ok: 0,
    said: 0,
    auto: 0,
    autoOk: 0,
    wrongClear: 0,
    autoWrongClear: 0,
    lost: 0,
    critical: 0,
    criticalMissed: 0,
    assumed: 0,
    autoAssumed: 0,
    asked: 0,
    real: 0,
    autoX: 0,
    exact: 0,
    answered: 0,
  };
  const list = [];
  for (const [i, r] of rows.entries()) {
    const got = new Map(proposals[i].map((p) => [p.id, p]));
    let fine = true;
    for (const id of new Set([...Object.keys(r.gold), ...got.keys()])) {
      const gold = r.gold[id] ?? "-";
      const p = got.get(id);
      const said = p ? codes[p.status] : "-";
      table[gold][said]++;
      const row = (ids[id] ??= { tp: 0, fp: 0, fn: 0 });
      if (gold !== "-") m.labels++;
      if (said !== "-") n.said++;
      if (gold === said) (n.ok++, row.tp++);
      else {
        fine = false;
        if (said !== "-") row.fp++;
        if (gold !== "-") row.fn++;
      }
      if (exposed(gold)) n.real++;
      if (exposed(gold) && critical.has(id)) {
        n.critical++;
        // Neither read as exposed nor asked about. Since 0.9 the application
        // never offers "spared": an item misread so is a neutral question.
        // OFFERS=1 scores the versions that did offer it.
        if (
          said === "-" ||
          (said === "X" && process.env.OFFERS) ||
          (said === "U" && !p.check)
        )
          n.criticalMissed++;
      }
      if (p?.check) n.asked++;
      if (p && !p.check) {
        n.auto++;
        if (gold === said) n.autoOk++;
        if (said === "X") n.autoX++;
      }
      if (exposed(gold) && said === "X") {
        n.wrongClear++;
        if (!p.check) (n.autoWrongClear++, list.push([r.key, id, gold]));
      }
      if (exposed(gold) && said === "-") n.lost++;
      if (!exposed(gold) && (said === "C" || said === "P")) {
        n.assumed++;
        if (!p.check) n.autoAssumed++;
      }
    }
    if (fine) n.exact++;
  }
  const f = (tp, fp, fn) =>
    tp + fp + fn ? pct(2 * tp, 2 * tp + fp + fn) : null;
  const mean = (x) =>
    Math.round((100 * x.reduce((a, b) => a + b, 0)) / x.length) / 100;
  const status = Object.fromEntries(
    [..."CPXUD"].map((s) => {
      const tp = table[s][s];
      const row = Object.values(table[s]).reduce((a, b) => a + b);
      const column = [...order].reduce((a, g) => a + table[g][s], 0);
      return [s, f(tp, column - tp, row - tp)];
    }),
  );
  const category = Object.fromEntries(
    Object.entries(ids).map(([k, v]) => [k, f(v.tp, v.fp, v.fn)]),
  );
  // What changes the plan: a mention without any claim (U) and an item that is
  // not reported (-) both mean "nothing is said to have leaked".
  const pair = (keys, same) => {
    let tp = 0,
      fp = 0,
      fn = 0;
    for (const g of order)
      for (const a of order) {
        const k = table[g][a];
        if (keys.includes(g) && keys.includes(a) && (same || g === a)) tp += k;
        else {
          if (keys.includes(a)) fp += k;
          if (keys.includes(g)) fn += k;
        }
      }
    return f(tp, fp, fn);
  };
  return {
    ...m,
    decisionF1: pair("CPXD", false),
    exposureF1: pair("CPD", true),
    microF1: pct(2 * n.ok, n.said + m.labels),
    precision: pct(n.ok, n.said),
    recall: pct(n.ok, m.labels),
    macroF1Status: mean(Object.values(status).filter((x) => x !== null)),
    macroF1Category: mean(Object.values(category)),
    noticesFullyRight: pct(n.exact, rows.length),
    status,
    category,
    proposedFalseExclusions: n.wrongClear,
    automaticFalseExclusions: n.autoWrongClear,
    automaticExclusions: n.autoX,
    falseExclusionRate: pct(n.autoWrongClear, n.real),
    realExposures: n.real,
    lostExposures: n.lost,
    criticalExposures: n.critical,
    criticalErrors: n.criticalMissed,
    criticalRecall: pct(n.critical - n.criticalMissed, n.critical),
    exposuresAssumedWrongly: n.assumed,
    automaticExposuresAssumedWrongly: n.autoAssumed,
    questionsPerNotice: Math.round((100 * n.asked) / rows.length) / 100,
    abstention: pct(n.asked, n.said),
    coverage: pct(n.auto, n.said),
    automaticAccuracy: pct(n.autoOk, n.auto),
    table,
    list,
  };
}
/** 95% interval of the micro-F1, resampling whole notices. */
export function interval(rows, proposals, times = 1000) {
  let seed = 12345;
  const next = () =>
    (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const each = rows.map((r, i) => {
    const got = proposals[i];
    return [
      got.filter((p) => r.gold[p.id] === codes[p.status]).length,
      got.length + Object.keys(r.gold).length,
    ];
  });
  const f = [];
  for (let k = 0; k < times; k++) {
    let a = 0,
      b = 0;
    for (let i = 0; i < each.length; i++) {
      const [x, y] = each[Math.floor(next() * each.length)];
      a += x;
      b += y;
    }
    f.push((200 * a) / b);
  }
  f.sort((a, b) => a - b);
  return [f[Math.floor(times * 0.025)], f[Math.floor(times * 0.975)]].map(
    (x) => Math.round(x * 10) / 10,
  );
}
if (process.argv[1]?.endsWith("evaluate.mjs")) {
  const rows = JSON.parse(readFileSync(data, "utf8"));
  const predictions =
    source === "rules" ? null : JSON.parse(readFileSync(source, "utf8"));
  const kept = predictions ? rows.filter((r) => predictions[r.key]) : rows;
  // Corpora labelled before version 5 only know 46 categories: compare on those.
  const known = process.env.IDS
    ? new Set(JSON.parse(readFileSync(process.env.IDS, "utf8")))
    : null;
  const scope = (list) => (known ? list.filter((p) => known.has(p.id)) : list);
  const proposals = kept.map((r) => {
    if (!predictions) return scope(judgeByRules(r.text));
    const at = sort(r.text).reported;
    return scope(
      judge(
        r.text,
        Object.entries(predictions[r.key]).map(([id, probabilities]) => ({
          id,
          probabilities,
          spans: at.filter((s) => s.id === id),
        })),
      ),
    );
  });
  for (const set of new Set(kept.map((r) => r.set))) {
    const pick = kept.map((r, i) => i).filter((i) => kept[i].set === set);
    const a = pick.map((i) => kept[i]),
      b = pick.map((i) => proposals[i]);
    const result = { set, interval: interval(a, b), ...measure(a, b) };
    if (process.argv.includes("--json")) console.log(JSON.stringify(result));
    else {
      const { category: _category, table, status, list, ...short } = result;
      console.log(short, JSON.stringify(status));
      console.table(table);
      console.log(list.map((x) => x.join(" ")).join("; "));
    }
  }
}
