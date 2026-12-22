import { taxonomy, type Status } from "./engine";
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
export const groupNames: [string, string][] = [
  ["Banque et revenus", "Banking and income"],
  ["Mots de passe", "Passwords"],
  ["Accès au compte", "Account access"],
  ["Identité et documents", "Identity and documents"],
  ["Santé et administratif", "Health and administrative"],
  ["Téléphone", "Phone"],
  ["Coordonnées, numérique et travail", "Contact, digital and work"],
];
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
