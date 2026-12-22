import { analyze, explanations, type Finding, type Status } from "../engine.ts";
import { taxonomy } from "../taxonomy.ts";
import { report, sort } from "./document.ts";
import { answers, type Reading } from "./reader.ts";
import { unwrap } from "./spans.ts";
/**
 * A proposal, and whether the person must answer before it counts. Until then
 * the item is never treated as cleared: see `untilAnswered`.
 */
export type Proposal = Finding & {
  check?: boolean;
  /** Named without any claim, for instance in the advice pages. */
  cited?: boolean;
};
/** Below these probabilities the reader abstains and asks. */
export const thresholds = { exposed: 0.8, noise: 0.9 };
const [confirmed, possible, excluded, unknown, conflict] = answers;

/** What an unanswered question counts as in the plan. Never as "excluded". */
export function untilAnswered(p: Proposal): Status {
  if (!p.check) return p.status;
  return p.status === confirmed ||
    p.status === possible ||
    p.status === conflict
    ? possible
    : unknown;
}

/** The sentences that name an item, quoted from the notice. */
export function passages(text: string, at: { start: number; end: number }[]) {
  const quoted: string[] = [];
  let done = -1;
  for (const { start, end } of [...at].sort((a, b) => a.start - b.start)) {
    if (start < done) continue;
    let from = start,
      to = end;
    while (
      from > 0 &&
      start - from < 200 &&
      !/[.!?]\s|\n\s*\n/.test(text.slice(from - 1, from + 1))
    )
      from--;
    while (
      to < text.length &&
      to - end < 200 &&
      !/[.!?]\s|\n\s*\n/.test(text.slice(to, to + 2))
    )
      to++;
    done = to;
    quoted.push(
      text
        .slice(from, to + 1)
        .replace(/\s+/g, " ")
        .trim(),
    );
    if (quoted.length === 3) break;
  }
  return quoted.join(" […] ");
}

/**
 * Items no claim was read about. Named in the advice only: shown apart, without
 * a question. Named in the report itself: ask.
 */
function others(text: string, known: Set<string>): Proposal[] {
  const { cited, reported } = sort(text);
  return [
    { at: reported, check: true, cited: false, rule: "AL4-unread-" },
    { at: cited, check: false, cited: true, rule: "AL4-advice-" },
  ].flatMap(({ at, rule, ...kind }) =>
    [...new Set(at.map((s) => s.id))]
      .filter((id) => !known.has(id))
      .map((id): Proposal => ({
        id,
        group: taxonomy.find((x) => x.id === id)!.group,
        status: unknown as Status,
        ...kind,
        evidence: passages(
          text,
          at.filter((s) => s.id === id),
        ),
        confidence: "low",
        reason: explanations.UNKNOWN[0],
        reasonEn: explanations.UNKNOWN[1],
        ruleId: rule + id,
      })),
  );
}

/** Proposals made by the language model, with its doubts kept. */
export function judge(text: string, readings: Reading[]): Proposal[] {
  const claims = readings.flatMap(({ id, probabilities: p, spans }) => {
    const group = taxonomy.find((x) => x.id === id)!.group;
    const noise = p[5];
    let top = 0;
    for (let i = 1; i < 6; i++) if (p[i] > p[top]) top = i;
    if (top === 5) {
      if (noise >= thresholds.noise) return [];
      top = 3; // Perhaps nothing: ask rather than drop it silently.
    }
    const status = answers[top] as Status;
    const sure = p[top];
    const check =
      // Clearing an exposed item is the costliest error: always ask.
      status === excluded ||
      status === conflict ||
      (status === unknown
        ? sure < thresholds.exposed
        : p[0] + p[1] < thresholds.exposed);
    const [reason, reasonEn] = explanations[status];
    return [
      {
        id,
        group,
        status,
        check,
        evidence: passages(text, spans),
        confidence: check ? "low" : sure >= 0.95 ? "high" : "medium",
        reason,
        reasonEn,
        ruleId: "AL4-reader-" + id,
      } satisfies Proposal,
    ];
  });
  return [...claims, ...others(text, new Set(readings.map((r) => r.id)))];
}

/** Proposals made by the rules alone, when the reader is not installed. */
export function judgeByRules(raw: string): Proposal[] {
  const text = unwrap(raw);
  const claims = analyze(report(text)).map((f) => ({
    ...f,
    // Measured: the rules are reliable when they report an exposure, much less
    // when they clear an item or cannot tell.
    check:
      f.confidence === "low" || f.status === excluded || f.status === unknown,
  }));
  return [...claims, ...others(text, new Set(claims.map((c) => c.id)))];
}
