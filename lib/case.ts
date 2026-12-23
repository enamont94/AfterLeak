import { taxonomy, type Status } from "../engine.ts";
import type { Age, Context, Country, Purpose } from "../risk.ts";
import { catalogue } from "../remediation.ts";
export type Selections = Record<string, Status>;
export type Entry = { at: string; what: string };
/**
 * Who settled each item: the analysis alone, the person agreeing with it, the
 * person correcting it, or the person adding it.
 */
export type Settled = "analysis" | "agreed" | "decided" | "corrected" | "added";
/** What a saved case contains. The notice and its excerpts are never included. */
export type Case = {
  v: 1;
  created: string;
  origin: string;
  /** True when the case started from a message. */
  notice: boolean;
  /** True when that message showed signs of a scam. */
  suspect: boolean;
  /** Only "incident" is about a breach. See remediation.ts. */
  purpose: Purpose;
  /** Data to protect when no breach is claimed. Never read as an exposure. */
  watch: string[];
  settled: Record<string, Settled>;
  /** Law chosen for the letters. Never deduced from language or residence. */
  law: Country;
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
  blocked: false,
  mfa: false,
  unsure: false,
  age: "",
  country: "FR",
};
export const countries: Country[] = ["FR", "EU", "UK", "US", "CA", "CH", "XX"];
export const newCase = (country: Country = "FR"): Case => ({
  v: 1,
  created: new Date().toISOString(),
  origin: "",
  notice: false,
  suspect: false,
  purpose: "incident",
  watch: [],
  settled: {},
  law: "XX",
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
const purposes: Purpose[] = ["incident", "prevention", "password"];
const settlements: Settled[] = [
  "analysis",
  "agreed",
  "decided",
  "corrected",
  "added",
];
const ages: Age[] = ["", "recent", "months", "old"];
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
    // Cases saved before 0.7 have none of these four fields.
    purpose: purposes.includes(x.purpose as Purpose)
      ? (x.purpose as Purpose)
      : "incident",
    watch: Array.isArray(x.watch)
      ? [...new Set(x.watch)].filter((id): id is string => ids.has(id))
      : [],
    settled: Object.fromEntries(
      Object.entries((x.settled ?? {}) as Record<string, unknown>).filter(
        ([id, how]) => ids.has(id) && settlements.includes(how as Settled),
      ),
    ) as Record<string, Settled>,
    law: countries.includes(x.law as Country) ? (x.law as Country) : "XX",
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
      blocked: context.blocked === true,
      mfa: context.mfa === true,
      unsure: context.unsure === true,
      age: ages.includes(context.age as Age) ? (context.age as Age) : "",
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
        .filter(([k]) => /^[a-z]{2,20}(?:-[A-Z]{2})?-(?:fr|en)$/.test(k))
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
