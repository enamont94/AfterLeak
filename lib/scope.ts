import { spans, type Span } from "./spans.ts";
/**
 * Who does a "not" apply to? Contrasts put two opposite claims in one sentence:
 * "your IBAN leaked, but not your password". This finds the items on each side
 * from the grammar of the contrast, whatever the items are.
 */
export type Scope = { id: string; side: "with" | "against" };
const article =
  "(?:votre|vos|le|la|les|l['’]|leur|mon|ma|mes|ton|ta|tes|your|the|my|any)";
const verb =
  "(?:a|ont|avait|avaient|est|sont|était|étaient|n['’](?:a|ont|est|était)|was|were|is|are|has|have|had|did)";
// Where the items ruled by an operator stop.
const stop = new RegExp(
  `[.;:!?]|(?<!\\p{L})(?:mais|but|however|cependant|en revanche|qui|which|${verb})(?!\\p{L})`,
  "iu",
);
const start = "(?<!\\p{L})",
  end = "(?!\\p{L})";
const denied = new RegExp(
  `${start}(?:(?:mais|et|and|but)\\s+)?(?:pas|non(?:\\s+pas)?|not)\\s+(?=${article})`,
  "giu",
);
const contrasted =
  /(?<!\p{L})(?:contrairement (?:à|aux?)|à la différence d(?:e|u|es)|unlike|as opposed to|in contrast (?:to|with))(?!\p{L})/giu;
const neither = new RegExp(
  `${start}(?:ni${end}.{2,200}?${start}ni|neither${end}.{2,200}?${start}nor)${end}.{2,200}?[,;]?\\s*(?:mais|but)${end}`,
  "giu",
);
const noted =
  /\((?:non |pas |not )(?:[^()]{0,20}\s)?(?:concern|vol|expos|touch|affect|taken|stolen|exposed|compromis|dérob|divulgu|copi|leaked|included|inclus|impacted)[^()]{0,20}\)/giu;
const negation =
  /(?<!\p{L})(?:ne|n['’]|not|never|jamais|aucune?|no)(?!\p{L})/iu;

export function scope(raw: string): Scope[] {
  // No real sentence is this long; the search below grows with its square.
  if (raw.length > 2000) return [];
  const items = spans(raw);
  if (items.length < 2) return [];
  const out = new Map<Span, Scope["side"]>();
  const region = (from: number) => {
    const rest = raw.slice(from);
    const cut = stop.exec(rest);
    return [from, from + (cut ? cut.index : rest.length)] as const;
  };
  const mark = (from: number, to: number, side: Scope["side"]) => {
    for (const s of items) if (s.start >= from && s.end <= to) out.set(s, side);
  };
  for (const m of raw.matchAll(neither)) {
    const after = m.index + m[0].length;
    mark(m.index, after, "against");
    const [from, to] = region(after);
    // "…but your name could not be verified" is another claim altogether.
    const clause = raw.slice(from).split(/[.;!?]/)[0];
    if (!negation.test(clause)) mark(from, to, "with");
  }
  for (const m of raw.matchAll(denied)) {
    // "The thief did not copy your IBAN": an ordinary denial, read elsewhere.
    const before = raw
      .slice(0, m.index)
      .split(/[,;.:]|\b(?:mais|but)\b/i)
      .pop()!;
    if (negation.test(before) || /(?:was|were|is|are|did|do)\s*$/i.test(before))
      continue;
    mark(...region(m.index + m[0].length), "against");
  }
  for (const m of raw.matchAll(contrasted)) {
    const [from, to] = region(m.index + m[0].length);
    // An introductory "Unlike your password, your email…" stops at the comma.
    const comma = m.index < 3 ? raw.indexOf(",", from) : -1;
    const limit = comma > 0 ? Math.min(to, comma) : to;
    const rest = raw.slice(0, m.index) + raw.slice(limit);
    mark(from, limit, negation.test(rest) ? "with" : "against");
  }
  for (const m of raw.matchAll(noted)) {
    const last = items.filter((s) => s.end <= m.index).pop();
    if (last && m.index - last.end < 25) out.set(last, "against");
  }
  if (!out.size) return [];
  // Items outside every operator keep the claim of the sentence itself.
  const negative = [...out.values()].includes("against");
  return items.flatMap((s): Scope[] => {
    const side = out.get(s);
    if (side) return [{ id: s.id, side }];
    const clause = raw.slice(s.end).split(/[.;!?]/)[0];
    const lead = raw.slice(0, s.start).split(/[,;.]/).pop()!;
    return negative && !negation.test(lead) && !negation.test(clause)
      ? [{ id: s.id, side: "with" }]
      : [];
  });
}
