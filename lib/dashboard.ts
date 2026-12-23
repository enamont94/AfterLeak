import {
  assess,
  type Action,
  type Context,
  type Origin,
  type Risk,
} from "../risk.ts";
/**
 * What the dashboard shows, computed from the plan itself. No figure, link or
 * level is written here: everything comes from risk.ts and remediation.ts.
 */

/** Risks that a data category triggers, and the plan's actions against them. */
export function related(id: string, risks: Risk[], actions: Action[]) {
  const mine = risks.filter((r) => r.ids.includes(id));
  const ids = new Set(mine.flatMap((r) => r.actions));
  return { risks: mine, actions: actions.filter((a) => ids.has(a.id)) };
}

/** Links of the map, limited to one category when one is selected. */
export function links(risks: Risk[], actions: Action[], only = "") {
  const plan = new Set(actions.map((a) => a.id));
  const shown = only ? risks.filter((r) => r.ids.includes(only)) : risks;
  const wires: [from: string, to: string][] = [];
  for (const r of shown) {
    for (const id of only ? [only] : r.ids)
      wires.push(["data:" + id, "risk:" + r.id]);
    wires.push(["risk:" + r.id, "harm:" + r.id]);
    for (const a of r.actions)
      if (plan.has(a)) wires.push(["harm:" + r.id, "action:" + a]);
  }
  const used = new Set(wires.map(([, to]) => to));
  return {
    risks: shown,
    actions: actions.filter((a) => used.has("action:" + a.id)),
    wires,
  };
}

/** Progress for each time frame of the plan, in order. */
export function horizonsOf(actions: Action[], done: string[]) {
  return [...new Set(actions.map((a) => a.when))]
    .sort((a, b) => a - b)
    .map((when) => {
      const mine = actions.filter((a) => a.when === when);
      return {
        when,
        name: mine[0].priority,
        total: mine.length,
        done: mine.filter((a) => done.includes(a.id)).length,
      };
    });
}

/** Actions to finish within 24 hours that are still open. */
export const urgent = (actions: Action[], done: string[]) =>
  actions.filter((a) => a.when <= 1 && !done.includes(a.id));

/**
 * Levels that really went down because of a measure the person declared.
 * Checked boxes never appear here: they prove nothing about the risk.
 */
export function lowered(
  en: boolean,
  confirmed: string[],
  possible: string[],
  context: Context,
  origin: Origin,
) {
  if (origin.purpose && origin.purpose !== "incident") return [];
  const now = assess(en, confirmed, possible, context, origin).risks;
  return (["blocked", "secured"] as const)
    .filter((k) => context[k])
    .flatMap((measure) =>
      assess(en, confirmed, possible, { ...context, [measure]: false }, origin)
        .risks.map((before) => ({
          measure,
          title: before.title,
          from: before,
          to: now.find((r) => r.id === before.id),
        }))
        .filter((x) => x.to && x.to.rank < x.from.rank)
        .map((x) => ({
          measure: x.measure,
          title: x.title,
          from: x.from.level,
          to: x.to!.level,
        })),
    );
}
