import { rules } from "./rules.ts";

export function planRows(
  en: boolean,
  ids: number[],
  done: number[],
): Array<{
  id: number;
  checked: boolean;
  priority: string;
  title: string;
  action: string;
}> {
  const t = (fr: string, eng: string) => (en ? eng : fr);
  if (!ids.length) {
    return [
      ...planRows(en, [6], done).map((r) =>
        r.id === 6
          ? {
              ...r,
              id: -4,
              checked: done.includes(-4),
              title: t("Messages suspects", "Suspicious messages"),
            }
          : r,
      ),
      {
        id: -2,
        checked: done.includes(-2),
        priority: t("Aujourd’hui", "Today"),
        title: t("Préciser le périmètre", "Clarify the scope"),
        action: t(
          "Demandez à l’organisme quelles données vous concernant ont été exposées. Revenez ensuite modifier votre sélection.",
          "Ask the organization which of your data was exposed, then update your selection.",
        ),
      },
      {
        id: -3,
        checked: done.includes(-3),
        priority: t("À surveiller", "Monitor"),
        title: t("Conserver les preuves", "Keep evidence"),
        action: t(
          "Conservez la notification et les échanges suspects en lieu sûr. Signalez toute activité inhabituelle au service concerné.",
          "Keep the notice and suspicious messages safe. Report unusual activity to the affected service.",
        ),
      },
    ].sort((a, b) => (a.id === -4 ? 1 : b.id === -4 ? -1 : 0));
  }
  return [-1, ...rules.map((_, i) => i).filter((i) => ids.includes(i))].map(
    (id) => ({
      id,
      checked: done.includes(id),
      priority: id < 3 ? t("Maintenant", "Now") : t("À surveiller", "Monitor"),
      title:
        id === -1
          ? t("Vérifier la source", "Verify the source")
          : rules[id][en ? 2 : 1],
      action:
        id === -1
          ? t(
              "Ouvrez directement le site officiel de l’organisme pour vérifier l’incident et son périmètre. Évitez les liens du message.",
              "Visit the organization’s official site directly to verify the incident and its scope. Avoid links in the message.",
            )
          : rules[id][en ? 4 : 3],
    }),
  );
}
export function displayName(raw: string) {
  return raw
    .normalize("NFC")
    .replace(/[^\p{L}\p{M} ’'-]/gu, "")
    .trim()
    .replace(/ +/g, " ")
    .slice(0, 32);
}
export function report(
  en: boolean,
  rows: ReturnType<typeof planRows>,
  name: string,
) {
  const who = displayName(name);
  const subject = en
    ? "AfterLeak — Your action plan"
    : "AfterLeak — Votre plan d’action";
  const greeting = (en ? "Hello" : "Bonjour") + (who ? " " + who : "") + ",";
  const completed = rows.filter((r) => r.checked).length;
  const body = [
    greeting,
    subject + " (" + completed + "/" + rows.length + ")",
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
  return { subject, body };
}
// Keep the address separate from the body and prohibit extra recipients or headers.
export function draft(address: string, subject: string, body: string) {
  const to = address.trim();
  if (
    to &&
    (to.length > 254 ||
      !/^[a-z0-9_+-]+(?:\.[a-z0-9_+-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,63}$/i.test(
        to,
      ))
  )
    return null;
  return (
    "mailto:" +
    to +
    "?subject=" +
    encodeURIComponent(subject.replace(/[\r\n]/g, "")) +
    "&body=" +
    encodeURIComponent(body.replace(/\n/g, "\r\n"))
  );
}
