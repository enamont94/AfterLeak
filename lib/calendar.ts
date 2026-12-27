/**
 * Reminders for the person's own calendar: a file made on the device. It
 * names no data, no organization and no incident, because calendars are often
 * shared. The dates are ours, not legal deadlines, and the text says so.
 */
const day = 86_400_000;
export const waits = [30, 90] as const;
const escape = (s: string) =>
  s.replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
/** Lines hold 75 bytes at most; the next one starts with a space. */
function fold(line: string) {
  const out: string[] = [];
  let row = "";
  for (const c of line) {
    if (new TextEncoder().encode(row + c).length > 74) {
      out.push(row);
      row = " ";
    }
    row += c;
  }
  return [...out, row].join("\r\n");
}
export function reminders(en: boolean, created: string, now = new Date()) {
  const start = new Date(created);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d+/g, "");
  const date = (d: Date) => stamp(d).slice(0, 8);
  const due = waits
    .map((n) => ({ n, at: new Date(start.getTime() + n * day) }))
    .filter(({ at }) => at > now);
  const title = en ? "Personal check-up" : "Faire le point";
  const text = en
    ? "Check your bank statements, your mail and the devices signed in to your accounts. If you kept your AfterLeak plan, go through what is left. Suggested date, not a legal deadline: move it if you like."
    : "Relisez vos relevés bancaires, votre courrier et les appareils connectés à vos comptes. Si vous avez gardé votre plan AfterLeak, reprenez ce qui reste. Date conseillée, pas un délai légal : déplacez-la si besoin.";
  const file = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AfterLeak//Plan//FR",
    ...due.flatMap(({ n, at }) => [
      "BEGIN:VEVENT",
      // Importing twice updates the reminder instead of doubling it.
      `UID:${stamp(start)}-${n}@afterleak.local`,
      "DTSTAMP:" + stamp(now),
      "DTSTART;VALUE=DATE:" + date(at),
      "DTEND;VALUE=DATE:" + date(new Date(at.getTime() + day)),
      "SUMMARY:" + escape(title),
      "DESCRIPTION:" + escape(text),
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "TRIGGER:PT9H",
      "DESCRIPTION:" + escape(title),
      "END:VALARM",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ];
  return {
    dates: due.map((d) => d.at),
    file: file.map(fold).join("\r\n") + "\r\n",
  };
}
