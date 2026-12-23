import { sort } from "./document.ts";
import type { Span } from "./spans.ts";
import type { Token } from "./tokenizer.ts";
import { weigh } from "./understand.ts";
/** Order of the answers given by the model. The last one means "not a data item". */
export const answers = [
  "CONFIRMED_EXPOSURE",
  "POSSIBLE_EXPOSURE",
  "EXPLICITLY_EXCLUDED",
  "UNKNOWN",
  "CONTRADICTORY_INFORMATION",
  "",
] as const;
export type Reading = { id: string; probabilities: number[]; spans: Span[] };
/** The two parts of the model, whatever runs them. */
export type Model = {
  /** Token ids of one window, giving one vector per token. */
  encode(ids: number[]): Promise<Float32Array>;
  /** Vectors, and which of them name each category, giving 6 numbers each. */
  decide(
    vectors: Float32Array,
    member: Float32Array,
    categories: number,
  ): Promise<Float32Array>;
};
const size = 382,
  overlap = 64;
/** Read a notice: which categories are named, and what is said about each. */
export async function read(
  text: string,
  tokenize: (text: string) => Token[],
  model: Model,
  progress: (done: number, total: number) => void = () => {},
): Promise<Reading[]> {
  const found = weigh(text, sort(text).reported);
  if (!found.length) return [];
  const tokens = tokenize(text);
  const names = (t: Token, s: Span) =>
    t.end > t.start && t.start < s.end && t.end > s.start;
  const windows: Token[][] = [];
  for (let i = 0; ; i += size - overlap) {
    const part = tokens.slice(i, i + size);
    // A window that names nothing cannot change the answer.
    if (part.some((t) => found.some((s) => names(t, s)))) windows.push(part);
    if (i + size >= tokens.length) break;
  }
  const kept: Token[] = [],
    vectors: Float32Array[] = [];
  for (const [n, part] of windows.entries()) {
    progress(n, windows.length);
    const edge = { id: 0, start: 0, end: 0 };
    vectors.push(await model.encode([0, ...part.map((t) => t.id), 2]));
    kept.push(edge, ...part, edge);
  }
  if (!kept.length) return [];
  const width = vectors[0].length / (windows[0].length + 2);
  const all = new Float32Array(kept.length * width);
  let at = 0;
  for (const v of vectors) {
    all.set(v, at);
    at += v.length;
  }
  const ids = [...new Set(found.map((s) => s.id))];
  const rows = ids
    .map((id) => {
      const own = found.filter((s) => s.id === id);
      return {
        id,
        own,
        row: kept.map((t) => (own.some((s) => names(t, s)) ? 1 : 0)),
      };
    })
    .filter(({ row }) => row.includes(1));
  const member = new Float32Array(rows.flatMap(({ row }) => row));
  const out = await model.decide(all, member, rows.length);
  return rows.map(({ id, own }, i) => ({
    id,
    spans: own,
    probabilities: Array.from(
      out.subarray(i * answers.length, (i + 1) * answers.length),
    ),
  }));
}
