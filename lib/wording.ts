import type data from "./wording-data.ts";
/**
 * How much a message is worded like a scam, from 0 to 1. A small linear model
 * read on this device: word pairs and letter groups, no meaning, no memory.
 * It never proves a fraud, and a low figure never proves the contrary.
 * Same steps as research/wording.py; a test compares both.
 */
export type Wording = typeof data;
export const levels = { likely: 0.6, doubtful: 0.2 };
function plain(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(
      /(?:https?:\/\/)?(?:[a-z0-9-]{1,63}\.){1,8}[a-z]{2,24}[^\s<>"')]*/g,
      " zlink ",
    )
    .replace(/[€$£]/g, " zmoney ")
    .replace(/\p{Nd}+/gu, "0")
    .replace(/[!?%]/g, " $& ")
    .replace(/[^a-z0!?%]+/g, " ")
    .trim()
    .split(" ");
}
export function wording(text: string, { bias, words }: Wording) {
  const list = plain(text.slice(0, 30_000));
  const whole = new Map<string, number>(),
    parts = new Map<string, number>();
  const count = (m: Map<string, number>, k: string) =>
    m.set(k, (m.get(k) ?? 0) + 1);
  list.forEach((word, i) => {
    count(whole, word);
    if (i) count(whole, list[i - 1] + " " + word);
    const padded = "<" + word + ">";
    for (const n of [3, 4, 5])
      for (let j = 0; j + n <= padded.length; j++)
        count(parts, "#" + padded.slice(j, j + n));
  });
  let sum = bias;
  for (const block of [whole, parts]) {
    let dot = 0,
      norm = 0;
    for (const [k, n] of block) {
      if (!Object.hasOwn(words, k)) continue;
      const [idf, weight] = words[k];
      const x = (1 + Math.log(n)) * idf;
      dot += x * weight;
      norm += x * x;
    }
    if (norm) sum += dot / Math.sqrt(norm);
  }
  return 1 / (1 + Math.exp(-sum));
}
export type Doubt = "likely" | "doubtful" | "none";
/** Phrases that scams use, but official letters too when they give advice. */
const phrases = new Set(["requests-data", "urgency", "payment"]);
/**
 * Overall caution level. Technical signs (deceptive link, reply address) count
 * alone. Phrases only count when the whole message also reads like a scam:
 * alone, they flagged 52 of 114 genuine official letters.
 * Without the wording model (tone undefined), every sign counts.
 */
export function doubt(
  signals: { id: string; severity: string }[],
  tone: number | undefined,
): Doubt {
  const warnings = signals.filter((s) => s.severity === "warning");
  if (tone === undefined) return warnings.length ? "likely" : "none";
  return tone >= levels.likely ||
    warnings.some((s) => !phrases.has(s.id) || tone >= levels.doubtful)
    ? "likely"
    : tone >= levels.doubtful
      ? "doubtful"
      : "none";
}
