import type { Status } from "./engine";
import type { Proposal } from "./lib/judge";
import { families, taxonomy } from "./taxonomy";
/** Translate inline: every screen keeps both languages side by side. */
export const translate = (en: boolean) => (fr: string, eng: string) =>
  en ? eng : fr.replace(/ (?=[?!:;»])|(?<=«) /g, "\u00a0");
export const labels: Record<Status, [string, string]> = {
  CONFIRMED_EXPOSURE: ["Exposition déclarée", "Reported exposure"],
  POSSIBLE_EXPOSURE: ["Exposition possible", "Possible exposure"],
  EXPLICITLY_EXCLUDED: ["Donnée écartée", "Excluded"],
  UNKNOWN: ["À préciser", "Unknown"],
  CONTRADICTORY_INFORMATION: ["Contradiction", "Conflicting statements"],
};
export const groupNames = families.map(([fr, en]) => [fr, en]);
/** Which part of the analysis proposed this. */
export function provenance(f: Proposal, en: boolean) {
  const names: Record<Proposal["source"], [string, string]> = {
    rules: ["règles", "rules"],
    model: ["modèle local", "local model"],
    both: ["règles et modèle d’accord", "rules and model agree"],
    disagreement: ["règles et modèle en désaccord", "rules and model disagree"],
    catalogue: ["catalogue public", "public catalogue"],
    unread: ["aucune lecture sûre", "no reliable reading"],
  };
  return names[f.source][en ? 1 : 0];
}
export function category(id: string, en: boolean) {
  const item = taxonomy.find((r) => r.id === id);
  return item ? (en ? item.en : item.fr) : id;
}
export function download(name: string, content: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
