/** Unigram (SentencePiece) tokenizer, limited to what the local reader needs. */
export type Token = { id: number; start: number; end: number };
export type Vocabulary = { pieces: string[]; scores: number[] };
const unknown = 3;
export function tokenizer({ pieces, scores }: Vocabulary) {
  const ids = new Map(pieces.map((p, i) => [p, i]));
  const longest = pieces.reduce((n, p) => Math.max(n, p.length), 0);
  const penalty = Math.min(...scores) - 10;
  /** Best split of one word: highest sum of piece scores. */
  function split(word: string) {
    const size = word.length;
    const best = new Array<number>(size + 1).fill(-Infinity);
    const from = new Array<number>(size + 1).fill(0);
    const piece = new Array<number>(size + 1).fill(unknown);
    best[0] = 0;
    for (let i = 0; i < size; i++) {
      if (best[i] === -Infinity) continue;
      const step = word.codePointAt(i)! > 0xffff ? 2 : 1;
      let single = false;
      for (let j = i + 1; j <= Math.min(size, i + longest); j++) {
        const id = ids.get(word.slice(i, j));
        if (id === undefined || id < 4) continue;
        if (j - i === step) single = true;
        const total = best[i] + scores[id];
        if (total > best[j]) {
          best[j] = total;
          from[j] = i;
          piece[j] = id;
        }
      }
      if (!single && best[i] + penalty > best[i + step]) {
        best[i + step] = best[i] + penalty;
        from[i + step] = i;
        piece[i + step] = unknown;
      }
    }
    const out: { id: number; start: number; end: number }[] = [];
    for (let j = size; j > 0; j = from[j])
      out.unshift({ id: piece[j], start: from[j], end: j });
    // Neighbouring unknown characters form one unknown token.
    return out.filter((t, i) => {
      if (t.id !== unknown || out[i + 1]?.id !== unknown) return true;
      out[i + 1].start = t.start;
      return false;
    });
  }
  return (text: string): Token[] => {
    const tokens: Token[] = [];
    for (const hit of text.matchAll(/\S+/gu)) {
      const raw = hit[0];
      // Compatibility forms may change the length: then use the whole word.
      const words = raw
        .normalize("NFKC")
        .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u00ad\ufeff]/g, "")
        .split(/\s+/)
        .filter(Boolean);
      const exact = words.length === 1 && words[0].length === raw.length;
      for (const word of words)
        for (const t of split("▁" + word))
          tokens.push({
            id: t.id,
            start: hit.index + (exact ? Math.max(0, t.start - 1) : 0),
            end: hit.index + (exact ? Math.max(0, t.end - 1) : raw.length),
          });
    }
    return tokens;
  };
}
