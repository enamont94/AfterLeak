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
  /\b(?:equifax|trans ?union|credit (?:bureau|reporting)|annualcreditreport|federal trade commission|attorney general|security freeze|credit freeze|fraud alert|police report|identitytheft\.gov|activation code|enrol?l(?:ment)? (?:by|code|in)|cybermalveillance|33 ?700|signal[- ]spam|perceval|d[ée]poser plainte)\b/i;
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
 * Words that look like data but are not the reader's: "open without a password",
 * "we changed our internal passwords", "La Mutuelle Orvane". Blanked, so that
 * every position in the text stays the same.
 */
const asides = new RegExp(
  [
    // No password protected the files: nothing says that one leaked.
    "(?:accessibles?|consultables?|ouvert\\p{L}*|lisibles?|t[ée]l[ée]chargeables?|expos[ée]\\p{L}*|accessible|reachable|open|readable|viewable|available|downloadable|exposed)(?: (?!mais|but)\\p{L}+){0,5} (?:sans|without)(?: (?:aucun|any|a|le moindre|needing|requiring|entering))* (?:mots? de passe|passwords?)",
    // The organization's own passwords. "All", "their" and "our customers'"
    // may be the reader's: never blanked.
    "(?:nos|our|its|ses)(?: (?:own|propres|internal|staff|employee|administrator|admin|system|corporate))* (?:mots de passe|passwords)(?! (?:client|utilisat|abonn|membre|user|customer|member|de(?:s| (?:vos|nos))? (?:client|utilisat|abonn|membre|compte)))(?![\\p{L}])",
    "(?:mots de passe|passwords) (?:internes|administrateurs?|d['’]administration|des (?:employ[ée]s|agents|salari[ée]s|collaborateurs))",
    "password (?:management|policy|policies|manager)(?: systems?)?",
    // The name of an insurer.
    "(?<=(?:^|[ (])(?:[Ll]a|[Vv]otre|[Nn]otre|[Aa]|[Àà]|[Dd]e) )Mutuelle(?= (?:d['’]|des |du |de la )?\\p{Lu}\\p{Ll})",
  ]
    .map((x) => `(?:${x})`)
    .join("|"),
  "gmu",
);
const plainly = (text: string) =>
  text.replace(asides, (m) => m.replace(/[^\n]/g, "·"));
/** Mentions the letter may be reporting, and those found in its advice only. */
export function sort(raw: string) {
  const text = plainly(raw);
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
export function report(raw: string) {
  const text = plainly(raw);
  let out = "",
    last = 0;
  for (const { start, end, advice } of blocks(text))
    if (advice) {
      out += text.slice(last, start);
      last = end;
    }
  return (out + text.slice(last)).replace(/\n\s*\n/g, "\n\n");
}
