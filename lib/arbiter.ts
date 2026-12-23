import type { Finding } from "../engine.ts";
import type data from "./arbiter-data.ts";
import { blocks } from "./document.ts";
import { spans, type Span } from "./spans.ts";
import { understand } from "./understand.ts";
/**
 * What surrounds each mention of a data item, as a bag of clues. The weights
 * that turn clues into an answer are learnt from labelled notices, instead of
 * being written one expression at a time.
 */
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’‘]/g, "'")
    .replace(/\p{Nd}+/gu, "0");
const tokens = (s: string) =>
  fold(s).match(/[a-z0]+(?:'(?=[a-z])[a-z]+)?|[,;:.?!()]/g) ?? [];
export type Clues = { id: string; spans: Span[]; clues: string[] };
export function clues(
  text: string,
  rules: ReadonlyMap<string, Pick<Finding, "status" | "confidence">>,
): Clues[] {
  const all = spans(text);
  const statements = understand(text);
  const zones = blocks(text);
  const lines = [...text.matchAll(/[^\n]+/g)].map((m) => ({
    start: m.index,
    end: m.index + m[0].length,
    text: m[0],
  }));
  const whole = new Set(statements.map((s) => "d:" + s.role));
  const size = "n:" + Math.min(6, Math.floor(Math.log2(text.length / 100 + 1)));
  const tidy = (from: number, to: number, own: Span) => {
    // Other data become one word: what counts is what is said of them.
    let out = "",
      last = from;
    for (const s of all) {
      if (s.start < last || s.end > to || s.start < from) continue;
      if (s.start < own.end && s.end > own.start) continue;
      out += text.slice(last, s.start) + " zdata ";
      last = s.end;
    }
    return tokens(out + text.slice(last, to)).filter(
      (w, i, l) => !(w === "zdata" && l[i - 1] === ",") || l[i - 2] !== "zdata",
    );
  };
  const groups = new Map<string, Span[]>();
  for (const s of all) groups.set(s.id, [...(groups.get(s.id) ?? []), s]);
  return [...groups].map(([id, list]) => {
    const bag = new Set<string>(["i:" + id, size]);
    const rule = rules.get(id);
    bag.add("R:" + (rule ? rule.status : "none"));
    if (rule) bag.add("R:" + rule.status + ":" + rule.confidence);
    bag.add("c:" + Math.min(list.length, 4));
    const roles = new Set<string>();
    for (const s of list.slice(0, 12)) {
      const n = statements.findIndex((x) => x.start < s.end && x.end > s.start);
      const st = statements[n];
      const advice = zones.some(
        (z) => z.advice && z.start < s.end && z.end > s.start,
      );
      const role = (st?.role ?? "none") + (advice ? "+advice" : "");
      roles.add(role);
      bag.add("r:" + role);
      bag.add("rp:" + (statements[n - 1]?.role ?? "none"));
      bag.add("rn:" + (statements[n + 1]?.role ?? "none"));
      const from = st?.start ?? Math.max(0, s.start - 200),
        to = st?.end ?? Math.min(text.length, s.end + 200);
      const before = tidy(Math.max(from, s.start - 300), s.start, s),
        after = tidy(s.end, Math.min(to, s.end + 300), s);
      before.slice(-6).forEach((w, i, l) => {
        bag.add("b:" + w);
        if (i) bag.add("b2:" + l[i - 1] + " " + w);
      });
      after.slice(0, 8).forEach((w, i, l) => {
        bag.add("a:" + w);
        if (i) bag.add("a2:" + l[i - 1] + " " + w);
      });
      const said = [...before, "zself", ...after];
      said.forEach((w, i) => {
        bag.add("s:" + w);
        if (i) bag.add("s2:" + said[i - 1] + " " + w);
      });
      // A list line says nothing alone: look at what introduces it.
      const l = lines.findIndex((x) => x.start < s.end && x.end > s.start);
      if (l >= 0 && lines[l].text.length < 90) {
        bag.add("list");
        for (let k = l - 1; k >= 0 && k > l - 25; k--)
          if (/:\s*$/.test(lines[k].text) || lines[k].text.length > 110) {
            const head = tokens(lines[k].text.slice(-260));
            head.forEach((w, i) => {
              bag.add("h:" + w);
              if (i) bag.add("h2:" + head[i - 1] + " " + w);
            });
            break;
          }
      }
    }
    bag.add("rs:" + [...roles].sort().join("|"));
    if (rule) bag.add("Rrs:" + rule.status + [...roles].sort().join("|"));
    for (const w of whole) bag.add(w);
    return { id, spans: list, clues: [...bag] };
  });
}

export type Weights = typeof data;
/** Confirmed, possible, excluded, unknown, conflicting, not about the reader. */
export const order = "CPXUD-";
type Table = { at: Map<string, number>; bytes: Int8Array };
const tables = new WeakMap<Weights, Table>();
function table(w: Weights): Table {
  let known = tables.get(w);
  if (!known) {
    known = {
      at: new Map(w.clues.split("\n").map((clue, i) => [clue, i])),
      bytes: Int8Array.from(atob(w.weights), (c) => c.charCodeAt(0)),
    };
    tables.set(w, known);
  }
  return known;
}
/** One share per answer. They rank the answers: they are not probabilities. */
export function weigh(list: readonly string[], w: Weights): number[] {
  const { at, bytes } = table(w);
  const on = list.map((c) => at.get(c)).filter((i) => i !== undefined);
  const scale = (4 / Math.sqrt(on.length + 1)) * w.step;
  const sums = [...w.bias];
  for (const v of on)
    for (let k = 0; k < order.length; k++)
      sums[k] += bytes[v * order.length + k] * scale;
  const top = Math.max(...sums);
  const raised = sums.map((x) => Math.exp(x - top));
  const total = raised.reduce((a, b) => a + b);
  return raised.map((x) => x / total);
}
