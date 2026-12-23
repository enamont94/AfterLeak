import type { Proposal } from "../lib/proposal.ts";
import type { Status } from "../engine.ts";
import { taxonomy } from "../taxonomy.ts";
import { get, limiter } from "./http.ts";
import type { Breach, BreachProvider, Result } from "./types.ts";

const url = "https://haveibeenpwned.com/api/v3/breaches";
const day = /^\d{4}-\d{2}-\d{2}/;
/** Validate the public response and keep only the fields that are displayed.
 * The HTML description and remote logos are deliberately discarded. */
export function parseBreaches(raw: string): Breach[] | null {
  let list: unknown;
  try {
    list = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(list)) return null;
  const out: Breach[] = [];
  for (const x of list.slice(0, 5000)) {
    if (
      typeof x?.Name !== "string" ||
      typeof x.Title !== "string" ||
      typeof x.BreachDate !== "string" ||
      !day.test(x.BreachDate) ||
      !Array.isArray(x.DataClasses) ||
      !x.DataClasses.every((c: unknown) => typeof c === "string")
    )
      continue;
    // Retired entries were withdrawn by the source.
    if (x.IsRetired === true) continue;
    out.push({
      id: x.Name.slice(0, 100),
      title: x.Title.slice(0, 120),
      domain: typeof x.Domain === "string" ? x.Domain.slice(0, 120) : "",
      date: x.BreachDate.slice(0, 10),
      added:
        typeof x.AddedDate === "string" && day.test(x.AddedDate)
          ? x.AddedDate.slice(0, 10)
          : "",
      verified: x.IsVerified === true,
      fabricated: x.IsFabricated === true,
      sensitive: x.IsSensitive === true,
      spamList: x.IsSpamList === true,
      classes: x.DataClasses.slice(0, 80).map((c: string) => c.slice(0, 80)),
    });
  }
  // A mostly unreadable answer means the format changed.
  return out.length && out.length >= list.length / 2 ? out : null;
}
const fold = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
export function searchBreaches(all: Breach[], query: string): Breach[] {
  const q = fold(query.replace(/^https?:\/\//i, "").replace(/^www\./i, ""));
  if (q.length < 2) return [];
  const rank = (b: Breach) => {
    const names = [fold(b.title), fold(b.id), fold(b.domain)];
    return names.includes(q)
      ? 0
      : names.some((n) => n.startsWith(q))
        ? 1
        : names.some((n) => n.includes(q))
          ? 2
          : 3;
  };
  return all
    .map((b) => ({ b, r: rank(b) }))
    .filter(({ r }) => r < 3)
    .sort((x, y) => x.r - y.r || y.b.date.localeCompare(x.b.date))
    .slice(0, 12)
    .map(({ b }) => b);
}
// Source class → AfterLeak category. Anything absent is shown as "not covered".
const classes: Record<string, string> = {
  "email addresses": "email",
  passwords: "password",
  "historical passwords": "password",
  "password hints": "question",
  "security questions and answers": "question",
  "mothers maiden names": "question",
  usernames: "username",
  "auth tokens": "token",
  "encrypted keys": "token",
  names: "name",
  "phone numbers": "phone",
  "physical addresses": "address",
  "dates of birth": "birthdate",
  "partial dates of birth": "birthdate",
  "places of birth": "birthplace",
  nationalities: "nationality",
  "citizenship statuses": "nationality",
  "ip addresses": "ip",
  "geographic locations": "location",
  "latitude and longitude pairs": "location",
  "credit cards": "card",
  "partial credit card data": "cardpartial",
  // Added with taxonomy 4.
  appointments: "appointments",
  "bank card numbers": "card",
  "booking details": "travel",
  "career levels": "jobtitle",
  "employment statuses": "jobtitle",
  "years of professional experience": "cv",
  "professional skills": "cv",
  "customer interactions": "support",
  "customer feedback": "support",
  "warranty claims": "support",
  "delivery instructions": "purchases",
  "shipment tracking numbers": "purchases",
  "clothing sizes": "preferences",
  "eating habits": "preferences",
  "device serial numbers": "device",
  disabilities: "disability",
  earnings: "income",
  "financial investments": "savings",
  "net worths": "savings",
  "loan information": "loan",
  "recovery email addresses": "email",
  "vehicle registration plates": "vehicle",
  "home ownership statuses": "family",
  "parenting plans": "family",
  "company names": "employer",
  "apps installed on devices": "software",
  comments: "messages",
  "ai prompts": "messages",
  "drinking habits": "intimate",
  "smoking habits": "intimate",
  "partial phone numbers": "phone",
  genders: "gender",
  salutations: "gender",
  photos: "photo",
  "profile photos": "photo",
  avatars: "photo",
  "account balances": "balance",
  "credit scores": "creditscore",
  "credit status information": "creditscore",
  "financial transactions": "transactions",
  "payment histories": "transactions",
  "payment methods": "transactions",
  purchases: "purchases",
  "purchasing habits": "purchases",
  "buying preferences": "preferences",
  "personal interests": "preferences",
  "travel plans": "travel",
  "travel habits": "travel",
  "flights taken": "travel",
  "licence plates": "vehicle",
  "vehicle details": "vehicle",
  "vehicle identification numbers (vins)": "vehicle",
  "job titles": "jobtitle",
  occupations: "jobtitle",
  "job applications": "cv",
  "social media profiles": "social",
  "social connections": "contacts",
  "address book contacts": "contacts",
  "customer service records": "support",
  "support tickets": "support",
  "browser user agent details": "software",
  "user website urls": "social",
  "login histories": "logs",
  "audio recordings": "recordings",
  "call records": "calls",
  "phone call logs": "calls",
  "cryptocurrency wallet addresses": "wallet",
  "loyalty program details": "loyalty",
  "reward program balances": "loyalty",
  "education levels": "student",
  "school grades (class levels)": "student",
  "academic records": "grades",
  "health insurance claims": "claim",
  "birth certificates": "birthcert",
  "criminal records": "judicial",
  "immigration status": "residence",
  "credit card cvv": "cvv",
  "bank account numbers": "bank",
  "social security numbers": "ssn",
  "partial government issued ids": "identity",
  "government issued ids": "identity",
  "passport numbers": "passport",
  "driver's licenses": "licence",
  "personal health data": "health",
  "health insurance information": "insurance",
  "private messages": "messages",
  "email messages": "messages",
  "chat logs": "messages",
  "sms messages": "messages",
  employers: "employer",
  "income levels": "income",
  "family structure": "family",
  "family members' names": "family",
  "marital statuses": "family",
  "spouses names": "family",
  "biometric data": "biometric",
  "browsing histories": "history",
  "website activity": "history",
  "device information": "device",
  "imei numbers": "device",
  "mac addresses": "mac",
  "taxation records": "tax",
  "utility bills": "proof",
  signatures: "signature",
  pins: "pin",
  "mnemonic phrases": "wallet",
  "display names": "username",
  nicknames: "username",
  "instant messenger identities": "username",
  "relationship statuses": "family",
  "imsi numbers": "device",
  "hiv statuses": "health",
  "drug habits": "intimate",
  "sexual orientations": "intimate",
  "sexual fetishes": "intimate",
  religions: "intimate",
  "political views": "intimate",
  "political donations": "intimate",
  ethnicities: "intimate",
  races: "intimate",
  castes: "intimate",
};
export function mapClasses(breach: Breach) {
  const known = new Set<string>(),
    other: string[] = [];
  for (const c of breach.classes) {
    const name = c.toLowerCase();
    // The catalogue is outside data: "constructor" is not one of our classes.
    const id = Object.hasOwn(classes, name) ? classes[name] : undefined;
    if (id) known.add(id);
    else other.push(c);
  }
  return { ids: [...known], other };
}
/** A catalogue entry describes an incident, never one person. The status stays
 * "possible" unless the reader has a personal confirmation. */
export function breachFindings(breach: Breach, personal: boolean): Proposal[] {
  const status: Status = personal ? "CONFIRMED_EXPOSURE" : "POSSIBLE_EXPOSURE";
  return mapClasses(breach).ids.map((id) => {
    const item = taxonomy.find((t) => t.id === id)!;
    return {
      id,
      group: item.group,
      status,
      evidence: `Have I Been Pwned · ${breach.title} · ${breach.date}`,
      confidence: personal ? "medium" : "low",
      reason: personal
        ? "Le catalogue associe cette catégorie à l’incident et vous avez une confirmation personnelle. Tous les comptes ne contiennent pas les mêmes données."
        : "Le catalogue associe cette catégorie à l’incident. Il ne dit pas si vous êtes concerné.",
      reasonEn: personal
        ? "The catalogue links this category to the incident and you have personal confirmation. Not every account held the same data."
        : "The catalogue links this category to the incident. It does not say whether you are affected.",
      ruleId: "HIBP-" + breach.id,
      source: "catalogue",
      at: [],
      date: breach.date,
    };
  });
}
export function hibp(enabled = true, request = get): BreachProvider {
  let cache: Breach[] | undefined;
  const allow = limiter(3000);
  return {
    id: "hibp",
    name: "Have I Been Pwned",
    homepage: "https://haveibeenpwned.com/",
    personalSearch: "https://haveibeenpwned.com/",
    origin: "https://haveibeenpwned.com",
    licence: "CC BY 4.0",
    enabled,
    async catalogue(): Promise<Result<Breach[]>> {
      if (!enabled) return { ok: false, reason: "disabled" };
      if (cache) return { ok: true, data: cache };
      if (!allow()) return { ok: false, reason: "rate-limited" };
      const answer = await request(url, { timeout: 15000 });
      if (!answer.ok) return answer;
      const parsed = parseBreaches(answer.data);
      if (!parsed) return { ok: false, reason: "invalid" };
      cache = parsed;
      return { ok: true, data: parsed };
    },
  };
}
