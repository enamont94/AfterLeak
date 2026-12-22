import type { Mail } from "./eml.ts";
import { requestsData } from "../engine.ts";
/** Observations that call for care. They never authenticate a message. */
export type Signal = {
  id:
    | "requests-data"
    | "urgency"
    | "payment"
    | "link-mismatch"
    | "link-foreign"
    | "link-odd"
    | "reply-to"
    | "free-mail"
    | "attachment";
  severity: "warning" | "note";
  detail: string;
};
const freeMail =
  /@(?:gmail|googlemail|outlook|hotmail|live|yahoo|ymail|proton|protonmail|gmx|orange|wanadoo|free|laposte|sfr|icloud|aol|mail)\.[a-z.]+$/;
const twoLevel = /\.(?:co|com|gouv|gov|org|ac|net|asso)\.[a-z]{2}$/;
/** Approximate registrable domain. Good enough to compare, not to trust. */
export function site(host: string) {
  const parts = host.toLowerCase().replace(/\.$/, "").split(".");
  return parts.slice(twoLevel.test("." + parts.join(".")) ? -3 : -2).join(".");
}
function host(url: string) {
  try {
    const u = new URL(url);
    return /^https?:$/.test(u.protocol) ? u.hostname : "";
  } catch {
    return "";
  }
}
export function inspect(text: string, mail?: Mail): Signal[] {
  const out: Signal[] = [];
  const add = (id: Signal["id"], severity: Signal["severity"], detail = "") => {
    if (!out.some((s) => s.id === id))
      out.push({ id, severity, detail: detail.slice(0, 120) });
  };
  const requested = requestsData(text);
  if (requested) add("requests-data", "warning", requested);
  const urgent =
    /\b(?:(?:sous|dans les) (?:24|48|72) ?h(?:eures)?|within (?:24|48) hours|immediately or|avant ce soir|dernier (?:avis|rappel)|final (?:notice|warning)|(?:compte|account) (?:sera|will be) (?:suspendu|bloqu\S+|ferm\S+|suspended|closed|locked|terminated)|suspension de vo\S+|avoid (?:suspension|cancell?ation)|permanent deletion)/i.exec(
      text,
    );
  if (urgent) add("urgency", "warning", urgent[0]);
  const money =
    /\b(?:(?:recevoir|obtenir|toucher|claim|receive|get) (?:votre|une|your|a|the) (?:indemnisation|remboursement|compensation|refund|settlement)|carte[- ]cadeau|gift card|crypto(?:monnaie|currency)?|bitcoin|western union|(?:move|transf[eé]re[rz]) (?:the|your|vos|votre) (?:money|funds|argent|fonds))\b/i.exec(
      text,
    );
  if (money) add("payment", "warning", money[0]);

  const sender = mail?.from.split("@")[1] ?? "";
  const links = [
    ...(mail?.links ?? []),
    ...[...text.matchAll(/https?:\/\/[^\s<>"')\]]+/gi)].map(([href]) => ({
      href,
      label: "",
    })),
  ].slice(0, 200);
  for (const { href, label } of links) {
    const target = host(href);
    if (!target) continue;
    if (/^\d+\.\d+\.\d+\.\d+$|xn--/.test(target) || target.startsWith("["))
      add("link-odd", "warning", target);
    const shown = /(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})/i.exec(label);
    if (shown && site(shown[1]) !== site(target))
      add("link-mismatch", "warning", shown[1] + " → " + target);
    else if (sender && site(sender) !== site(target))
      add("link-foreign", "note", target);
  }
  if (mail) {
    const reply = mail.replyTo.split("@")[1];
    if (reply && sender && site(reply) !== site(sender))
      add("reply-to", "warning", mail.replyTo);
    if (freeMail.test(mail.from)) add("free-mail", "warning", mail.from);
    if (mail.attachments.length)
      add("attachment", "note", mail.attachments.join(", "));
  }
  return out;
}
