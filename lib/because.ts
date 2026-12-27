import { assess, type Action, type Context, type Origin } from "../risk.ts";
/**
 * Why each action is in the plan: the data and the answers that put it there.
 * Nothing is written by hand. The plan is computed again without each item,
 * and with that item alone: the engine itself says what it depends on.
 */
const facts = ["fraud", "phished", "reuse", "unsure"] as const;
export type Fact = (typeof facts)[number];
export type Cause = { data: string[]; facts: Fact[] };
export function because(
  actions: Action[],
  confirmed: string[],
  possible: string[],
  context: Context,
  origin: Origin,
): Map<string, Cause> {
  const ids = (sure: string[], maybe: string[], c = context, o = origin) =>
    new Set(assess(false, sure, maybe, c, o).actions.map((a) => a.id));
  const without = (list: readonly string[] = [], id: string) =>
    list.filter((x) => x !== id);
  const none = { ...origin, unknown: [], unresolved: false, watch: [] };
  const base = ids([], [], context, none);
  const watched = origin.purpose && origin.purpose !== "incident";
  const all = watched
    ? (origin.watch ?? [])
    : [...new Set([...confirmed, ...possible, ...(origin.unknown ?? [])])];
  const causes = new Map<string, Cause>(
    actions.map((a) => [a.id, { data: [], facts: [] }]),
  );
  for (const id of all) {
    const less = ids(without(confirmed, id), without(possible, id), context, {
      ...origin,
      unknown: without(origin.unknown, id),
      watch: without(origin.watch, id),
    });
    const alone = ids(
      confirmed.filter((x) => x === id),
      possible.filter((x) => x === id),
      context,
      {
        ...none,
        unknown: origin.unknown?.filter((x) => x === id),
        watch: origin.watch?.filter((x) => x === id),
      },
    );
    for (const [action, cause] of causes)
      if (!less.has(action) || (alone.has(action) && !base.has(action)))
        cause.data.push(id);
  }
  for (const fact of facts) {
    if (!context[fact]) continue;
    const less = ids(confirmed, possible, { ...context, [fact]: false });
    for (const [action, cause] of causes)
      if (!less.has(action)) cause.facts.push(fact);
  }
  // This box does not add the action: it puts it first.
  if (context.reuse && !causes.get("reuse")?.facts.includes("reuse"))
    causes.get("reuse")?.facts.push("reuse");
  return causes;
}
