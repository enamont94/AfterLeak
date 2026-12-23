import { maxLinks, type Mail } from "./eml.ts";
import { analyze, requestsData } from "../engine.ts";
/** Observations that call for care. They never authenticate a message. */
export type Signal = {
  id:
    | "requests-data"
    | "urgency"
    | "payment"
    | "link-mismatch"
    | "link-foreign"
    | "link-odd"
    | "link-lookalike"
    | "link-short"
    | "click"
    | "sender-name"
    | "sender-checks"
    | "reply-to"
    | "free-mail"
    | "attachment";
  severity: "warning" | "note";
  detail: string;
};
const freeMail =
  /@(?:(?:gmail|googlemail|outlook|hotmail|live|yahoo|ymail|proton|protonmail|gmx|icloud|aol|mail)\.(?:com|fr|net|me|ch|de|co\.uk)|laposte\.net|wanadoo\.fr)$/;
// Often imitated names, matched only when glued to something else.
const brand =
  "ameli|vitale|impots?|francetravail|pole-?emploi|caf|antai|amendes?|crit-?air|laposte|chronopost|colissimo|mondialrelay|ants|orange|sfr|netflix|paypal|amazon|apple|microsoft|google|usps|irs|dhl|fedex|ups|bank|banque";
const lookalike = new RegExp(
  "(?:^|\\.)(?:[a-z0-9-]+-)?(?:" +
    brand +
    ")-[a-z0-9-]+\\.[a-z]{2,}$|(?:^|\\.)[a-z0-9]+-(?:" +
    brand +
    ")\\.[a-z]{2,}$",
);
const official = /\.(?:gouv\.fr|gov|gov\.uk|europa\.eu)$/;
const shortener =
  /^(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|rebrand\.ly|ow\.ly|rb\.gy|t\.ly|shorturl\.at|urlz\.fr|lc\.cx|vu\.fr)$/;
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
const sentences = (text: string) =>
  text
    .slice(0, 60000)
    .split(/(?<=[.!?])\s+|[\r\n]+/u)
    .map((line) => line.trim().slice(0, 600))
    .filter(Boolean);
const command =
  /\b(?:confirme[zr]|saisi(?:ssez|r)|renseigne[zr]|communique[zr]|valide[zr]|entre[zr]|indique[zr]|transmette[zr]|confirm|enter|submit|provide|verify|validate) (?:nous )?(?:(?:vos|votre|your|the|le|les|la|un|a) )/i;
// "Ne tardez pas : confirmez…" is still an order; "ne confirmez jamais…" is not.
const forbidden = /\b(?:ne|jamais|never|not|don['’]t)\s+(?:\S+\s+){0,2}$/i;
const ordinary =
  /\b(?:v[ée]rifie[zr]|surveille[zr]|contr[ôo]le[zr]|check|review|verify|monitor) (?:r[ée]guli[èe]rement )?(?:vos|votre|your) (?:(?:bank|account|credit|recent) )?(?:comptes?|relev[ée]s?|op[ée]rations?|mouvements?|accounts?|statements?|transactions?|reports?|activity)/i;
function asks(line: string) {
  if (ordinary.test(line)) return false;
  if (requestsData(line)) return true;
  const order = command.exec(line);
  return Boolean(
    order &&
    !forbidden.test(line.slice(0, order.index)) &&
    analyze(line.slice(order.index)).length,
  );
}
const deadline =
  /\b(?:(?:sous|dans les|avant) (?:12|24|48|72) ?h(?:eures)?\b|within (?:the next )?(?:12|24|48|72) hours)/i;
// An organization reports its own legal deadline to the regulator.
const ownDeadline =
  /\b(?:CNIL|autorit[ée]|r[ée]gulateur|regulator|authorit(?:y|ies)|ICO|commissioner|attorney general|(?:nous avons|avons|we|was|were|a [ée]t[ée]) (?:have )?(?:notifi|inform|report|contain|d[ée]clar|pr[ée]ven|discover|d[ée]couv|bloqu)|of (?:discovery|becoming aware)|qui ont suivi)/i;
const threat =
  /\b(?:immediately or|avant ce soir|dernier (?:avis|rappel)|final (?:notice|warning)|(?:compte|acc[èe]s|droits?|carte|ligne|dossier|account|access|services?|benefits|card) (?:sera|seront|will be) (?:d[ée]finitivement |permanently )?(?:suspend|bloqu|ferm|interromp|d[ée]sactiv|r[ée]sili|cl[oô]|clos|lock|terminat|cancel|deactivat)|suspension de vo|avoid (?:suspension|cancell?ation)|permanent deletion|(?:appelez|rappelez|call)(?: \S+){0,3} (?:imm[ée]diatement|d['’]urgence|sans attendre|now|immediately|urgently)|(?:appelez|call) (?:imm[ée]diatement|now))/i;
const money =
  /\b(?:(?:recevoir|obtenir|toucher|claim|receive|get) (?:votre|une|your|a|the) (?:indemnisation|remboursement|compensation|refund|settlement|payment|reward)|carte[- ]cadeau|gift card|crypto(?:monnaie|currency)?|bitcoins?|\bBTC\b|western union|(?:move|transf[eé]re[rz]) (?:the|your|vos|votre) (?:money|funds|argent|fonds)|(?:frais|fee|payer|payez|r[ée]gle[rz]|pay)(?: \S+){0,6} (?:\d+[.,]?\d* ?(?:€|euros?|\$|£)|[$£€] ?\d+)|(?:virement|paiement|pr[ée]l[èe]vement|transfer|payment)(?: \S+){0,6} (?:en attente|pending|suspect|inhabituel))/i;
export function inspect(text: string, mail?: Mail): Signal[] {
  const out: Signal[] = [];
  const add = (id: Signal["id"], severity: Signal["severity"], detail = "") => {
    if (!out.some((s) => s.id === id))
      out.push({ id, severity, detail: detail.slice(0, 120) });
  };
  // The HTML part may say something else than the plain text on screen.
  const everything = text + (mail?.hidden ? "\n" + mail.hidden : "");
  for (const line of sentences(everything)) {
    if (asks(line)) add("requests-data", "warning", line);
    const pressing =
      threat.exec(line) ??
      (ownDeadline.test(line) ? null : deadline.exec(line));
    if (pressing) add("urgency", "warning", pressing[0]);
    const paid = money.exec(line);
    if (paid) add("payment", "warning", paid[0]);
    const click =
      /\b(?:cliquez (?:ici|sur)|click (?:here|the link|below|on)|(?:scannez|flashez|scan) (?:ce|le|this|the) (?:qr|code))/i.exec(
        line,
      );
    if (click) add("click", "note", click[0]);
  }

  const sender = mail?.from.split("@")[1] ?? "";
  const links: { href: string; label: string; bare?: boolean }[] = [
    ...(mail?.links ?? []),
    // Addresses are often written without "https://".
    ...[
      ...everything
        .slice(0, 60000)
        .matchAll(
          /(?<![@\p{L}\p{N}.-])(?:https?:\/\/)?((?:[a-z0-9-]{1,63}\.){1,6}[a-z]{2,18})(?![\p{L}\p{N}@])[^\s<>"')\]]{0,500}/giu,
        ),
    ].map(([href]) => ({
      href: /^https?:/i.test(href) ? href : "https://" + href,
      label: "",
      bare: !/^https?:/i.test(href),
    })),
    ...[...everything.matchAll(/https?:\/\/[\d[][^\s<>"')]{3,200}/gi)].map(
      ([href]) => ({ href, label: "" }),
    ),
  ];
  if (links.length >= maxLinks) add("link-odd", "warning", "2000+");
  links.length = Math.min(links.length, maxLinks);
  for (const link of links) {
    const { href, label } = link;
    const target = host(href);
    if (!target) continue;
    if (/^\d+\.\d+\.\d+\.\d+$|xn--/.test(target) || target.startsWith("["))
      add("link-odd", "warning", target);
    if (shortener.test(target)) add("link-short", "warning", target);
    if (lookalike.test(target) && !official.test(target))
      add("link-lookalike", "warning", target);
    const shown = /(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})/i.exec(label);
    if (shown && site(shown[1]) !== site(target))
      add("link-mismatch", "warning", shown[1] + " → " + target);
    else if (sender && !link.bare && site(sender) !== site(target))
      add("link-foreign", "note", target);
  }
  if (mail) {
    const reply = mail.replyTo.split("@")[1];
    if (reply && sender && site(reply) !== site(sender))
      add("reply-to", "warning", mail.replyTo);
    if (freeMail.test(mail.from)) add("free-mail", "warning", mail.from);
    const claimed = /[\w.+-]+@([\w-]+(?:\.[\w-]+)+)/.exec(mail.fromName);
    if (claimed && site(claimed[1]) !== site(sender))
      add("sender-name", "warning", claimed[0] + " → " + mail.from);
    if (mail.failed.length)
      add("sender-checks", "warning", mail.failed.join(", ").toUpperCase());
    if (mail.attachments.length)
      add("attachment", "note", mail.attachments.join(", "));
  }
  return out;
}
