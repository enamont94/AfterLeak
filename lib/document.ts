import { spans, type Span } from "./spans.ts";
import { role } from "./understand.ts";
/**
 * Real letters run over several pages, and most of them is advice: credit
 * bureaus, regulators, enrolment codes. Data named there was not declared
 * exposed. This separates what the letter reports from what it recommends.
 */
export type Block = { start: number; end: number; advice: boolean };
const reports =
  /^(?:what happened|what (?:personal |type of )?information (?:was|may have been)|what (?:data|we know)|which (?:data|information)|notice of (?:a )?(?:data|security)|que s.est.il pass[ée]|ce qui s.est pass[ée]|quelles? (?:sont les )?(?:donn[ée]es|informations)|les faits|(?:nature|description) de (?:l.incident|la violation)|donn[ée]es (?:concern|expos))/i;
const advises =
  /^(?:what (?:can )?you (?:can|should) do|what (?:can|should) you do|what (?:we are|are we) doing|what (?:is|are) .{2,30} doing|steps (?:you|to)\b|additional (?:steps|resources|information|important)|(?:for )?more information|for further|other important|monitor(?:ing)? |place a (?:fraud|security)|(?:security|credit) freeze|fraud alert|credit report|enroll?ment|how to enroll|(?:information|recommended steps) (?:about|to help)|best practices|for (?:residents of|\w+(?: \w+)? residents)|contact information|to enroll|recommend|helpful|que (?:pouvez|devez)|ce que (?:vous|nous) (?:pouvez|devez|faisons|avons)|(?:nos|quelques) (?:conseils|recommandations)|recommandations|conseils|mesures (?:prises|recommand)|les (?:bons )?(?:r[ée]flexes|gestes)|(?:comment )?(?:vous )?prot[ée]ger|en cas de|pour (?:en savoir|toute question)|nous contacter|contact)/i;
// Sentences that only ever belong to advice, whatever the heading above them.
const generic =
  /\b(?:equifax|trans ?union|credit (?:bureau|reporting)|annualcreditreport|federal trade commission|attorney general|security freeze|credit freeze|fraud alert|police report|identitytheft\.gov|activation code|enrol?l(?:ment)? (?:by|code|in)|cybermalveillance|33 ?700|signal[- ]spam|perceval|d[ée]poser plainte|(?:will|would|shall|do) never (?:ask|request|call)|(?:ne|n['’]) ?(?:vous )?(?:demand|r[ée]clam)\w* jamais)\b/i;
// Unless the same sentence reports something about the reader's own data.
const about =
  /\b(?:may have (?:been|included|contained)|(?:was|were) (?:\w+ )?(?:accessed|acquired|exposed|stolen|copied|taken|involved|affected|impacted|compromised|included)|contained|impacted|ont [ée]t[ée]|a [ée]t[ée]|contenai(?:t|ent)|figurai(?:t|ent)|sont concern|est concern|n.(?:est|ont|a|sont) pas)\b/i;
const claims = new Set(["reported", "possible", "excluded", "mixed", "open"]);
export function blocks(text: string): Block[] {
  const out: Block[] = [];
  let advice = false;
  for (const hit of text.matchAll(/[^\n]+/g)) {
    const line = hit[0].trim();
    if (!line) continue;
    // "Dear <<First Name>>" names the reader, not leaked data.
    if (
      /^(?:dear|bonjour|madame|monsieur|ch[eè]re?)\b.{0,80}[,:]$/i.test(line)
    ) {
      out.push({
        start: hit.index,
        end: hit.index + hit[0].length,
        advice: true,
      });
      continue;
    }
    const head = line.replace(/^[\s•*#>\d.):–-]+/, "").slice(0, 80);
    const titled = line.length < 90 || /^[^.]{4,60}[.:?]\s/.test(line);
    if (titled && reports.test(head)) advice = false;
    else if (titled && advises.test(head)) advice = true;
    if (advice)
      out.push({
        start: hit.index,
        end: hit.index + hit[0].length,
        advice: true,
      });
    // A short notice may hold everything in one paragraph: judge each sentence.
    else
      for (const part of hit[0].matchAll(/.+?(?:[.!?](?=\s)|$)/g))
        out.push({
          start: hit.index + part.index,
          end: hit.index + part.index + part[0].length,
          advice:
            generic.test(part[0]) &&
            !about.test(part[0]) &&
            !claims.has(role(part[0])),
        });
  }
  return out;
}
/**
 * Words that may not be about the reader's data: "open without a password",
 * "we changed our internal passwords", "La Mutuelle Orvane". They are never
 * removed: hiding a real exposure is far worse than a question too many.
 */
const asides = new RegExp(
  [
    // No password protected the files: nothing says that one leaked.
    "(?<!\\p{L})(?:accessibles?|consultables?|ouvert\\p{L}*|lisibles?|t[ée]l[ée]chargeables?|expos[ée]\\p{L}*|accessible|reachable|open|readable|viewable|available|downloadable|exposed)(?: (?!mais|but)\\p{L}+){0,5} (?:sans|without)(?: (?:aucun|any|a|le moindre|needing|requiring|entering))* (?:mots? de passe|passwords?)",
    // The organization's own passwords.
    "(?<!\\p{L})(?:nos|our)(?: (?:own|propres|internal|staff|employee|administrator|admin|system|corporate))* (?:mots de passe|passwords)(?! (?:client|utilisat|abonn|membre|user|customer|member|de(?:s| (?:vos|nos))? (?:client|utilisat|abonn|membre|compte)))(?![\\p{L}])",
    "(?:mots de passe|passwords) (?:internes|administrateurs?|d['’]administration|des (?:employ[ée]s|agents|salari[ée]s|collaborateurs))",
    "password (?:management|policy|policies)(?: systems?)?",
    // A change of password that went as planned.
    "(?:mot de passe|password) (?:a (?:bien )?[ée]t[ée]|(?:was|has been)(?: successfully)?) (?:modifi|chang|r[ée]initialis|mis [àa] jour|reset|updated)\\p{L}*(?![^.!?\\n]*(?:stolen|leak|exposed|compromis|taken|copied|vol[ée]|fuit|divulg|copi[ée]))",
    // The name of an insurer.
    "(?<=(?:^|[ (])(?:[Ll]a|[Aa]|[Àà]|[Dd]e) )Mutuelle(?= (?:d['’]|des |du |de la )?\\p{Lu}\\p{Ll})",
  ]
    .map((x) => `(?:${x})`)
    .join("|"),
  "gmu",
);
/** The whole message is an exercise or an example: nothing happened. */
const drill =
  /(?<!\p{L})(?:(?:sc[ée]nario|incident|cas) fictif|fictitious|fictional (?:scenario|incident)|(?:this|ceci) (?:is|est) (?:only |just |uniquement |seulement )?(?:a |une? )?(?:drill|simulation|exercise|exercice|test(?! (?:of|de|du) (?:our|nos|notre|the|la|le) (?:new|nouve)))(?!\p{L}))(?!\p{L})/iu;
/** The sentence tells of an exercise, or repeats the press. Others may not. */
const hearsay =
  /(?<!\p{L})(?:exercice de (?:crise|simulation|s[ée]curit[ée])|(?:security|crisis|tabletop) (?:drill|exercise)|selon (?:la presse|les m[ée]dias)|according to (?:the )?(?:press|media|news))(?!\p{L})/iu;
const sentenceAt = (text: string, s: { start: number; end: number }) =>
  (/[^.!?\n]*$/.exec(text.slice(Math.max(0, s.start - 400), s.start))?.[0] ??
    "") + (/^[^.!?\n]*/.exec(text.slice(s.start, s.end + 400))?.[0] ?? "");
/** "Phone ; N", "IBAN — no": the last cell of a short line says no. */
const refused =
  /(?:[;:|\t=]|\s[-–—])\s*(?:n|non|no|aucune?|none|never|jamais|ko|0|✗|✘|❌)\s*[|;.]?\s*$/iu;
const bullet = /^\s*(?:[-–—•*·▪◦]|\d{1,2}[.)])\s*/u;
/** "Unaffected data" above a list, with or without a colon. */
const cleared =
  /(?<!\p{L})(?:un(?:affected|touched|exposed|compromised|impacted)|safe|spared|(?:not|non|pas)(?! (?:chiffr|encrypt|hach|hash|prot[ée]|crypt|only|seulement|uniquement))|n['’]ont pas|aucun\p{L}*|hors|[ée]pargn\p{L}*|intact\p{L}*|excluded?|exclu\p{L}*|pr[ée]serv\p{L}*)(?!\p{L})/iu;
/** Every mention sits in a table cell or under a title that denies it. */
export function setAside(
  text: string,
  at: readonly { start: number; end: number }[],
) {
  if (!at.length) return false;
  const line = (i: number) => {
    const from = text.lastIndexOf("\n", i - 1) + 1,
      to = text.indexOf("\n", i);
    return { from, text: text.slice(from, to < 0 ? text.length : to) };
  };
  return at.every((s) => {
    let l = line(s.start);
    if (l.text.length > 110) return false;
    if (refused.test(l.text)) return true;
    if (!bullet.test(l.text)) return false;
    for (let n = 0; n < 40 && l.from > 0; n++) {
      l = line(l.from - 1);
      if (!l.text.trim() || bullet.test(l.text)) continue;
      return l.text.length <= 110 && cleared.test(l.text);
    }
    return false;
  });
}
/** Every mention may be about something else: ask, state nothing. */
export function aside(
  text: string,
  at: readonly { start: number; end: number }[],
) {
  if (!at.length) return false;
  if (drill.test(text)) return true;
  const found = [...text.matchAll(asides)].map((m) => [
    m.index,
    m.index + m[0].length,
  ]);
  return at.every(
    (s) =>
      found.some(([a, b]) => s.start < b && s.end > a) ||
      hearsay.test(sentenceAt(text, s)),
  );
}
/** Mentions the letter may be reporting, and those found in its advice only. */
export function sort(text: string) {
  const zones = blocks(text).filter((b) => b.advice);
  const all = spans(text);
  const reported = all.filter(
    (s) => !zones.some((z) => s.start < z.end && s.end > z.start),
  );
  const ids = new Set(reported.map((s) => s.id));
  const cited: Span[] = all.filter((s) => !ids.has(s.id));
  return { reported, cited };
}
/** The text without its advice, for engines that read all of it. */
export function report(text: string) {
  let out = "",
    last = 0;
  for (const { start, end, advice } of blocks(text))
    if (advice) {
      out += text.slice(last, start);
      last = end;
    }
  return (out + text.slice(last)).replace(/\n\s*\n/g, "\n\n");
}
