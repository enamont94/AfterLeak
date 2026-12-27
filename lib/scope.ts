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
  /(?<!\p{L})(?:contrairement (?:à|aux?)|à la différence d(?:e|u|es)|à l['’]inverse d(?:e|u|es)|unlike|as opposed to|in contrast (?:to|with))(?!\p{L})/giu;
const neither = new RegExp(
  `${start}(?:ni${end}.{2,200}?${start}ni|neither${end}.{2,200}?${start}nor)${end}.{2,200}?[,;]?\\s*(?:mais|but)${end}`,
  "giu",
);
const noted =
  /\((?:non |pas |not )(?:[^()]{0,20}\s)?(?:concern|vol|expos|touch|affect|taken|stolen|exposed|compromis|dérob|divulgu|copi|leaked|included|inclus|impacted)[^()]{0,20}\)/giu;
// "n'a", "n’ont": the apostrophe is glued to the verb that follows.
const negation =
  /(?<!\p{L})(?:n['’]|(?:ne|not|never|jamais|aucune?|no|none|\p{L}+n['’]t)(?!\p{L}))/iu;
const taken =
  "(?:vol|dérob|copi|divulgu|expos|compromis|consult|télécharg|extrait|pirat|fuit|leaked|stolen|taken|copied|exposed|disclosed|accessed|downloaded|compromised|affected|touch|concern|impact)";
const happened = new RegExp(`${start}${taken}`, "iu");
const listed =
  /(?<!\p{L})(?:(?:in|part of) the (?:\p{L}+ )?(?:files?|data|list)|dans l[ea]s? (?:\p{L}+ )?(?:fichiers?|données|liste)|figur\p{L}+)(?!\p{L})/iu;
/** "…but your IBAN was", "…mais votre IBAN l'a été", "votre adresse si". */
const elliptic =
  /(?:(?<!\p{L})(?:l['’](?:a|ont|est|était)(?: bien)? été|si|oui|le (?:sont|seraient)|(?:was|were|did|has|have|is|are)(?: been)?))\s*[.!]*\s*$/iu;
const ellipticDenial =
  /(?<!\p{L})(?:ne l['’](?:a|ont|est|était) pas(?: été)?|ne le sont pas|(?:was|were|did|has|have|is|are) not(?: been)?|(?:was|were|did|has|have|is|are)n['’]t)\s*[.!]*\s*$/iu;
const joint =
  /[,;]?\s*(?<!\p{L})(?:mais|but|however|en revanche|alors que|tandis que|whereas|while|bien que|although|though|quoique|pourtant|yet)(?!\p{L})\s*,?|[;,]\s*/giu;
/**
 * Side of each item when two full clauses oppose each other: "your password was
 * not leaked, but your IBAN was". Null when a clause has no claim of its own.
 */
function clauses(raw: string, items: Span[]) {
  const cuts = [...raw.matchAll(joint)].map((m) => [
    m.index,
    m.index + m[0].length,
  ]);
  const parts: [number, number][] = [];
  let from =
    /^\s*(?:bien qu(?:e|['’])|although|though|while)\s*/iu.exec(raw)?.[0]
      .length ?? 0;
  for (const [a, b] of [...cuts, [raw.length, raw.length]]) {
    if (a > from) parts.push([from, a]);
    from = b;
  }
  const sides = parts.map(([a, b]) => {
    const text = raw.slice(a, b);
    if (ellipticDenial.test(text)) return "against" as const;
    if (elliptic.test(text) && !negation.test(text)) return "with" as const;
    if (!happened.test(text) && !listed.test(text)) return null;
    return negation.test(text) ? ("against" as const) : ("with" as const);
  });
  const held = parts.map(([a, b]) =>
    items.filter((s) => s.start >= a && s.end <= b),
  );
  // Only when every clause that names an item makes its own claim, and they differ.
  if (held.some((h, i) => h.length && !sides[i])) return null;
  if (new Set(sides.filter((_, i) => held[i].length)).size < 2) return null;
  return new Map(held.flatMap((h, i) => h.map((s) => [s, sides[i]!] as const)));
}
const without = new RegExp(
  `(?<=[,(]\\s*|${taken}\\p{L}*\\s+)(?:sans|without)\\s+(?=${article})`,
  "giu",
);
const none =
  /^\s*(?:aucune?s?|no|none of)(?!\p{L}).{2,160}?[,;]\s*(?:seulement|uniquement|seuls?|seules?|only|just)(?!\p{L})/iu;
const besides =
  /(?<!\p{L})(?:aucune?|no)(?!\p{L}).{1,60}?(?<!\p{L})(?:autres? qu(?:e|['’])|hormis|other than|besides)(?!\p{L})/iu;
const included = /(?<!\p{L})(?:y compris|notamment|dont|including)(?!\p{L})/iu;
const everythingBut =
  /(?<!\p{L})(?:tout|toutes|everything|all)(?!\p{L}).{0,40}(?<!\p{L})(?:sauf|excepté|hormis|à l['’]exception d(?:e|u|es)|except(?: for)?)(?!\p{L})/iu;

/**
 * What a whole sentence says when it reads as a denial, or as a claim, only on
 * the surface. Null in every ordinary case.
 */
export function stance(raw: string): "against" | "unsure" | "with" | null {
  if (raw.length > 2000) return null;
  // Told so by mistake; safe unless…; hidden in the file.
  if (
    /(?<!\p{L})(?:mistakenly|wrongly|à tort|par erreur)(?!\p{L}).{0,40}(?<!\p{L})(?:told|informed|said|indiqué|annoncé|informé|écrit)(?!\p{L})/iu.test(
      raw,
    ) ||
    /(?<!\p{L})(?:sauf si|unless|à moins que)(?!\p{L})/iu.test(raw) ||
    (/(?<!\p{L})(?:était|étaient|est|sont|was|were|is|are) (?:masqu|mask|redact|caviard)/iu.test(
      raw,
    ) &&
      !negation.test(raw))
  )
    return "unsure";
  // "…, on the other hand, was not": the verb is in the sentence before.
  if (
    !happened.test(raw) &&
    !/^\s*(?:si|if)(?!\p{L})/iu.test(raw) &&
    !/(?<!\p{L})(?:la (?:première|deuxième|troisième|dernière)|the (?:first|second|third|last))(?!\p{L})/iu.test(
      raw,
    )
  ) {
    // Not for "your name was there; your contract was not": two claims.
    const before = [...raw.matchAll(joint)].pop();
    const alone =
      !before ||
      !/\p{L}+\s+(?:a|ont|est|sont|was|were|is|are)(?!\p{L})/iu.test(
        raw.slice(0, before.index),
      );
    if (alone && ellipticDenial.test(raw)) return "against";
    if (
      /^\s*(?:en revanche|par contre|mais|but|however|in contrast)(?!\p{L})/iu.test(
        raw,
      ) &&
      elliptic.test(raw) &&
      !negation.test(raw)
    )
      return "with";
  }
  // French "ne … que" means "only".
  if (
    /(?<!\p{L})n(?:e |['’])(?:(?!(?<!\p{L})(?:pas|plus|jamais|aucune?)(?!\p{L}))[^,.;]){3,50} que (?:votre|vos|leur|les?|la|des?) /iu.test(
      raw,
    ) &&
    happened.test(raw) &&
    !/(?<!\p{L})(?:confirm|montr|indiqu|prouv|savons|pens|affirm|rien)/iu.test(
      raw,
    )
  )
    return "with";
  // "Not viewed: downloaded." One act is denied, a worse one is stated.
  if (
    /(?:pas été|not|n['’]t) (?:\p{L}+ )?\p{L}+[,;]? (?:(?:mais|but) )?(?:il|elle|ils|elles|it|they|they were|it was) (?:a|ont|was|were|has|have) (?:bien |been |été )*(?!pas|not)/iu.test(
      raw,
    ) &&
    happened.test(raw.split(/[,;]|(?<!\p{L})(?:mais|but)(?!\p{L})/iu).pop()!)
  )
    return "with";
  // "Not changed after it was stolen": the "not" is about something else.
  const other =
    /(?:pas|not|n['’]t|jamais|never) (?:encore |yet |été |been )*(?:modifi|chang|supprim|delet|effac|eras|réinitialis|reset|chiffr|encrypt|remplac|replac|alter)/iu.exec(
      raw,
    );
  if (other) {
    const rest = raw.slice(other.index + other[0].length);
    if (happened.test(rest) && !negation.test(rest)) return "with";
  }
  if (
    /(?<!\p{L})(?:personne n(?:e|['’])(?!\s*(?:ignor|dout|cont))|nobody(?! (?:doubt|disput|den))|no one(?! (?:doubt|disput|den))|aucun (?:tiers|pirate|attaquant) n(?:e|['’]))/iu.test(
      raw,
    ) ||
    /(?<!\p{L})(?:tent(?:é|ative)|essay|tried|attempt)[^.]{0,160}(?<!\p{L})(?:échoué|sans succès|en vain|failed|unsuccessful|without success|bloquée?s?|blocked)(?!\p{L})/iu.test(
      raw,
    ) ||
    /(?<!\p{L})(?:bloqu|stopp|arrêt|interromp|block|stopped|contained)[^.]{0,60}(?<!\p{L})(?:avant (?:que|qu['’]|de|d['’])|before)(?!\p{L})/iu.test(
      raw,
    ) ||
    /(?<!\p{L})(?:mais pas|but not|pas) (?:l[ea]s? (?:vôtres?|votres?)|yours)(?!\p{L})/iu.test(
      raw,
    )
  )
    return "against";
  // Negated protection is exposure, not exclusion: "your bank details
  // were not spared", "votre IBAN n'a pas été épargné", "not unaffected".
  if (
    /(?:(?<!\p{L})(?:pas|not|never|jamais|non)(?!\p{L})|n['’]t)(?:\s+\p{L}+){0,3}?\s+(?:épargn|spared|unaffected|intact)/iu.test(
      raw,
    ) &&
    // Not a contrast, hedge, hypothesis or reported claim: those keep
    // their own reading elsewhere and must not flip the whole sentence.
    !/(?<!\p{L})(?:mais|but|however|cependant|en revanche|not only|pas seulement|may|might|peut-être|necessarily|nécessairement|disait|prétend|claimed|said)(?!\p{L})/iu.test(
      raw,
    ) &&
    !/^\s*(?:si|if)(?!\p{L})/iu.test(raw)
  )
    return "with";
  return null;
}

export function scope(raw: string): Scope[] {
  // No real sentence is this long; the search below grows with its square.
  if (raw.length > 2000) return [];
  const items = spans(raw);
  if (items.length < 2)
    return items.length && besides.test(raw)
      ? [{ id: items[0].id, side: "with" }]
      : [];
  const opposed = clauses(raw, items);
  if (opposed) return [...opposed].map(([s, side]) => ({ id: s.id, side }));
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
    // "Spared: the passwords, not the e-mails" turns the other way round.
    const spared = /(?:épargné|spared|safe|protég|intact)/iu.test(
      before + raw.slice(0, m.index),
    );
    mark(...region(m.index + m[0].length), spared ? "with" : "against");
    if (spared) mark(0, m.index, "against");
  }
  for (const m of raw.matchAll(without))
    if (happened.test(raw.slice(0, m.index)) && !negation.test(raw))
      mark(...region(m.index + m[0].length), "against");
  const only = none.exec(raw);
  if (only) {
    mark(0, only[0].length, "against");
    mark(only[0].length, raw.length, "with");
  }
  const rest = everythingBut.exec(raw);
  const plus = included.exec(raw);
  if (rest && plus && plus.index > rest.index) {
    mark(rest.index, plus.index, "against");
    mark(...region(plus.index + plus[0].length), "with");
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
  // Set the aside apart: "your email, not your password, was stolen".
  const blank = (t: string) => t.replace(denied, (m) => " ".repeat(m.length));
  return items.flatMap((s): Scope[] => {
    const side = out.get(s);
    if (side) return [{ id: s.id, side }];
    const clause = blank(raw)
      .slice(s.end)
      .split(/[.;!?]/)[0];
    const lead = raw.slice(0, s.start).split(/[,;.]/).pop()!;
    return negative && !negation.test(lead) && !negation.test(clause)
      ? [{ id: s.id, side: "with" }]
      : [];
  });
}
