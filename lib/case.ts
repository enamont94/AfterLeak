import { taxonomy, type Status } from "../engine.ts";
import type { Context } from "../risk.ts";
import { catalogue } from "../remediation.ts";
export type Selections = Record<string, Status>;
export type Entry = { at: string; what: string };
/** What a saved case contains. The notice and its excerpts are never included. */
export type Case = {
  v: 1;
  created: string;
  origin: string;
  choices: Selections;
  context: Context;
  done: string[];
  notes: string;
  history: Entry[];
};
export const storageKey = "afterleak.case";
export const maxNotes = 4000;
export const emptyContext: Context = {
  fraud: false,
  reuse: false,
  secured: false,
};
export const newCase = (): Case => ({
  v: 1,
  created: new Date().toISOString(),
  origin: "",
  choices: {},
  context: emptyContext,
  done: [],
  notes: "",
  history: [],
});
const statuses: Status[] = [
  "CONFIRMED_EXPOSURE",
  "POSSIBLE_EXPOSURE",
  "EXPLICITLY_EXCLUDED",
  "UNKNOWN",
  "CONTRADICTORY_INFORMATION",
];
const text = (x: unknown, max: number) =>
  typeof x === "string" ? x.slice(0, max) : "";
const date = (x: unknown) =>
  typeof x === "string" && !Number.isNaN(Date.parse(x))
    ? new Date(x).toISOString()
    : new Date().toISOString();
/** Rebuild a trusted object from imported data; unknown fields are dropped. */
export function restore(raw: unknown): Case {
  const x = raw as Record<string, unknown>;
  if (!x || typeof x !== "object" || x.v !== 1) throw new Error("format");
  const ids = new Set(taxonomy.map((t) => t.id));
  const actions = new Set(catalogue.map((a) => a.id));
  const context = (x.context ?? {}) as Record<string, unknown>;
  return {
    v: 1,
    created: date(x.created),
    origin: text(x.origin, 120),
    choices: Object.fromEntries(
      Object.entries((x.choices ?? {}) as Record<string, unknown>).filter(
        ([id, s]) => ids.has(id) && statuses.includes(s as Status),
      ),
    ) as Selections,
    context: {
      fraud: context.fraud === true,
      reuse: context.reuse === true,
      secured: context.secured === true,
    },
    done: Array.isArray(x.done)
      ? [...new Set(x.done)].filter((id): id is string => actions.has(id))
      : [],
    notes: text(x.notes, maxNotes),
    history: Array.isArray(x.history)
      ? x.history
          .slice(-200)
          .map((h) => ({ at: date(h?.at), what: text(h?.what, 200) }))
          .filter((h) => h.what)
      : [],
  };
}
