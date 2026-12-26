import type { Status } from "./engine";
import type { Proposal } from "./lib/proposal";
import { families, taxonomy } from "./taxonomy";
/** Translate inline: every screen keeps both languages side by side. */
export const translate = (en: boolean) => (fr: string, eng: string) =>
  en ? eng : fr.replace(/ (?=[?!:;»])|(?<=«) /g, "\u00a0");
export const labels: Record<Status, [string, string]> = {
  CONFIRMED_EXPOSURE: ["Annoncée touchée", "Reported as affected"],
  POSSIBLE_EXPOSURE: ["Peut-être touchée", "Perhaps affected"],
  EXPLICITLY_EXCLUDED: ["Épargnée", "Spared"],
  UNKNOWN: ["On ne sait pas", "Not known"],
  CONTRADICTORY_INFORMATION: [
    "Le texte se contredit",
    "The text contradicts itself",
  ],
};
export const groupNames = families.map(([fr, en]) => [fr, en]);
/** Which part of the analysis proposed this. */
export function provenance(f: Proposal, en: boolean) {
  const names: Record<Proposal["source"], [string, string]> = {
    rules: ["analyse intégrée", "built-in analysis"],
    model: ["lecteur précis", "precise reader"],
    both: ["analyse et lecteur d’accord", "analysis and reader agree"],
    disagreement: [
      "analyse et lecteur en désaccord",
      "analysis and reader disagree",
    ],
    catalogue: ["catalogue public", "public catalogue"],
    unread: ["aucune lecture sûre", "no reliable reading"],
  };
  return names[f.source][en ? 1 : 0];
}
/** What the analysis offered. "Spared" is never offered: the person decides. */
export function reading(f: Proposal, en: boolean) {
  return f.status === "EXPLICITLY_EXCLUDED"
    ? en
      ? "none, you decide"
      : "aucune, à vous de juger"
    : labels[f.status][en ? 1 : 0];
}
/** Why, in one sentence. A denial is described, never endorsed. */
export function why(f: Proposal, en: boolean) {
  return f.status === "EXPLICITLY_EXCLUDED"
    ? en
      ? "The passage contains a denial. Only you can tell whether it covers your data."
      : "Le passage contient une négation. Vous seul pouvez dire si elle vise vos données."
    : en
      ? f.reasonEn
      : f.reason;
}
export function category(id: string, en: boolean) {
  const item = taxonomy.find((r) => r.id === id);
  return item ? (en ? item.en : item.fr) : id;
}
/** Scrolls to a place and gives it the focus. */
export function reveal(node: Element | null) {
  if (!(node instanceof HTMLElement)) return;
  node.closest("details")?.setAttribute("open", "");
  if (node.tabIndex < 0) node.tabIndex = -1;
  node.scrollIntoView({
    block: "start",
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
  node.focus({ preventScroll: true });
}
export function download(name: string, content: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
