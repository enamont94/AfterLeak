import { backed, type Action } from "./remediation.ts";
export type Row = {
  checked: boolean;
  priority: string;
  title: string;
  action: string;
};
export function displayName(raw: string) {
  return raw
    .normalize("NFC")
    .replace(/[^\p{L}\p{M} ’'-]/gu, "")
    .trim()
    .replace(/ +/g, " ")
    .slice(0, 32);
}
/** The plan as text, to copy or keep. The person's name is never in it. */
export function report(en: boolean, rows: Row[], situation = "") {
  const subject = en
    ? "AfterLeak — Your action plan"
    : "AfterLeak — Votre plan d’action";
  const completed = rows.filter((r) => r.checked).length;
  return [
    subject + " (" + completed + "/" + rows.length + ")",
    ...(situation ? [situation] : []),
    ...rows.map(
      (r) =>
        (r.checked ? "[x] " : "[ ] ") +
        r.priority +
        " · " +
        r.title +
        "\n" +
        r.action,
    ),
    en
      ? "Based on your selections. This does not confirm a breach."
      : "Plan basé sur votre sélection. Il ne confirme pas une fuite.",
  ].join("\n\n");
}
/** What the PDF also shows: country, data by status, risks, limits, sources. */
export function details(
  en: boolean,
  plan: {
    date: string;
    country: string;
    groups: { label: string; names: string }[];
    risks: string[];
    actions: Pick<
      Action,
      "title" | "limits" | "source" | "checkedOn" | "backing"
    >[];
  },
) {
  const t = (fr: string, other: string) => (en ? other : fr);
  const list = (rows: string[]) => rows.map((r) => "- " + r).join("\n");
  return [
    t("Date du plan : ", "Date of the plan: ") + plan.date,
    t("Pays où vous vivez : ", "Country you live in: ") + plan.country,
    t("DONNÉES", "DATA") +
      "\n" +
      list(
        plan.groups.map(
          (g) => g.label + t(" : ", ": ") + (g.names || t("Aucune", "None")),
        ),
      ),
    t(
      "Une donnée absente de cette liste n’est pas protégée pour autant.",
      "Data missing from this list is not therefore safe.",
    ),
    ...(plan.risks.length
      ? [t("RISQUES", "RISKS") + "\n" + list(plan.risks)]
      : []),
    t("LIMITES ET SOURCES", "LIMITS AND SOURCES") +
      "\n" +
      list(
        plan.actions.map(
          (a) =>
            `${a.title}${t(" : ", ": ")}${a.limits}\n  ${a.source} (${backed(a, en)})`,
        ),
      ),
  ].join("\n\n");
}
