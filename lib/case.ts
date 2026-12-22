import { taxonomy, type Status } from "../engine.ts";
import type { Context, Country } from "../risk.ts";
import { catalogue } from "../remediation.ts";
export type Selections = Record<string, Status>;
export type Entry = { at: string; what: string };
/** What a saved case contains. The notice and its excerpts are never included. */
export type Case = {
  v: 1;
  created: string;
  origin: string;
  /** True when the case started from a message. */
  notice: boolean;
  /** True when that message showed signs of a scam. */
  suspect: boolean;
  choices: Selections;
  context: Context;
  done: string[];
  notes: string;
  /** Edited letters, by template and language. */
  letters: Record<string, string>;
  history: Entry[];
};
export const storageKey = "afterleak.case";
export const maxNotes = 4000;
export const emptyContext: Context = {
  fraud: false,
  reuse: false,
  secured: false,
  phished: false,
  country: "FR",
};
export const countries: Country[] = ["FR", "EU", "US", "XX"];
export const newCase = (country: Country = "FR"): Case => ({
  v: 1,
  created: new Date().toISOString(),
  origin: "",
  notice: false,
  suspect: false,
  choices: {},
  context: { ...emptyContext, country },
  done: [],
  notes: "",
  letters: {},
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
    notice: x.notice === true,
    suspect: x.suspect === true,
    choices: Object.fromEntries(
      Object.entries((x.choices ?? {}) as Record<string, unknown>).filter(
        ([id, s]) => ids.has(id) && statuses.includes(s as Status),
      ),
    ) as Selections,
    context: {
      fraud: context.fraud === true,
      reuse: context.reuse === true,
      secured: context.secured === true,
      phished: context.phished === true,
      country: countries.includes(context.country as Country)
        ? (context.country as Country)
        : "FR",
    },
    done: Array.isArray(x.done)
      ? [...new Set(x.done)].filter((id): id is string => actions.has(id))
      : [],
    notes: text(x.notes, maxNotes),
    letters: Object.fromEntries(
      Object.entries((x.letters ?? {}) as Record<string, unknown>)
        .filter(([k]) => /^[a-z]{2,20}-(?:fr|en)$/.test(k))
        .slice(0, 20)
        .map(([k, v]) => [k, text(v, 8000)]),
    ),
    history: Array.isArray(x.history)
      ? x.history
          .slice(-200)
          .map((h) => ({ at: date(h?.at), what: text(h?.what, 200) }))
          .filter((h) => h.what)
      : [],
  };
}
