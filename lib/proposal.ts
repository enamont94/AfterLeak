import type { Finding, Status } from "../engine.ts";
/**
 * A proposal, and whether the person must answer before it counts. Until then
 * the item is never treated as cleared: see `untilAnswered`.
 */
export type Proposal = Finding & {
  check?: boolean;
  /** Named without any claim, for instance in the advice pages. */
  cited?: boolean;
  /** Where the proposal comes from. A person's correction is kept apart. */
  source: "rules" | "model" | "both" | "disagreement" | "catalogue" | "unread";
  /** Where the item is named in the text that was read. */
  at: { start: number; end: number }[];
};
/** What an unanswered question counts as in the plan. Never as "excluded". */
export function untilAnswered(p: Proposal): Status {
  if (!p.check) return p.status;
  return p.status === "CONFIRMED_EXPOSURE" ||
    p.status === "POSSIBLE_EXPOSURE" ||
    p.status === "CONTRADICTORY_INFORMATION"
    ? "POSSIBLE_EXPOSURE"
    : "UNKNOWN";
}
