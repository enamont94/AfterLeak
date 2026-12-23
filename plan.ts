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
export function report(en: boolean, rows: Row[], name: string, situation = "") {
  const who = displayName(name);
  const subject = en
    ? "AfterLeak — Your action plan"
    : "AfterLeak — Votre plan d’action";
  const greeting = (en ? "Hello" : "Bonjour") + (who ? " " + who : "") + ",";
  const completed = rows.filter((r) => r.checked).length;
  const body = [
    greeting,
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
