import { blocks } from "./document.ts";
import { spans } from "./spans.ts";
import { tells, understand } from "./understand.ts";
/**
 * Words the vocabulary does not know. When a list names data and one of its
 * members means nothing to the reader, silence would hide it: "your name, your
 * IBAN and the make-up of your household". These members are shown to the
 * person, who says what they are. Nothing is guessed.
 */
export type Unread = { start: number; end: number; words: string };
const separators =
  /[,;:()•\n]|\s[-–—]\s|(?<=^|\s)(?:et|and|ou|or|ainsi que|as well as|along with|together with|de même que|mais|but|plus|sur lesquel(?:s|les)|avec|with)(?=\s)/gi;
// Verbs that say data were in something, taken, or seen.
const reports =
  /\b(?:cont(?:ient|ained|ains|enai(?:t|ent)|iennent)|compr(?:end|enai(?:t|ent)|ennent)|includ(?:e|es|ed|ing)|compris(?:ing|ed|es?)?|mentionn\w+|figur\w+|indiqu\w+|port(?:e|ent|ai(?:t|ent))|regroup\w+|(?:ont|a|avait|avaient) (?:pu |peut-être )?(?:être |été )|expos\w+|vol[ée]\w*|d[ée]rob\w+|copi\w+|consult\w+|divulgu\w+|t[ée]l[ée]charg\w+|exfiltr\w+|extrait\w*|fuit\w+|compromi\w+|accessibles?|visibles?|concern\w+|accessed|stolen|taken|copied|leaked|viewed|viewable|viewing|obtained|acquired|disclosed|exported|published|posted|seen|read|gave|gives|lists?|listed|shows?|showed|held|holds?|returned|compromised|impacted|affected|involved|was|were|appear\w*)\b/i;
// A member with one of these is a clause, not the name of a data item.
const clause =
  /(?<![\p{L}'’])(?:nous|we|our|notre|nos|us|il|ils|elle|elles|on|it|they|he|she|this|these|those|ce|cette|ces|cela|celui|celle|ceux|a|ont|avons|avez|est|sont|était|étaient|sera|seront|peut|peuvent|pourrait|pourraient|is|are|was|were|has|have|had|been|be|may|might|could|can|cannot|will|would|should|did|does|do|not|pas|aucun|aucune|jamais|no|none|if|si|when|quand|lorsque|after|before|après|avant|depuis|since|during|pendant|entre|between|because|car|please|merci|veuillez|dear|bonjour|madame|monsieur|cordialement|sincerely|par|by|dans|pour|for|from|chez|against|contre|vous|you|je|i|y|se|s|été|être|avoir)(?![\p{L}])/iu;
const relative =
  /\s(?:que|qui|qu['’]|dont|où|that|which|who|whose|you|vous|tel(?:s|les?)? que|such as|like|comme|when|lors|used|utilisée?s?|linked|liée?s?|associated|associée?s?|stored|enregistrée?s?|held|transmise?s?|fournie?s?|provided|given|communiquée?s?|renseignée?s?|figurant|contenue?s?|we|nous|if|si|for|pour|with|avec|dans|in|on|sur|from)\b.*$/isu;
// General words that name no particular kind of data.
const general =
  /^(?:(?:vos|votre|your|the|les?|la|l['’]|des|du|de|d['’]|une?|an?|some|all|toutes?|tous|certaine?s|autres?|other|any|copies?|copie de|a copy of|le détail de|details? of|the following|suivante?s|personal|personnel(?:le)?s?|different|various|private|sensitive|same|own|entire|whole)\s*)*(?:donn[ée]es?|informations?|data|details?|[ée]l[ée]ments?|items?|dossiers?|files?|fichiers?|records?|documents?|archives?|comptes?|accounts?|messages?|courriers?|letters?|lettres?|demandes?|requests?|services?|syst[èe]mes?|systems?|serveurs?|servers?|bases?|databases?|incidents?|attaques?|attacks?|attaquants?|attackers?|intrus?|intruders?|intrusions?|acc[èe]s|access|clients?|customers?|patients?|members?|adh[ée]rents?|assur[ée]e?s?|personnes?|people|persons?|users?|utilisateurs?|abonn[ée]s?|subscribers?|sal[ari]+[ée]s?|employees?|prestataires?|providers?|suppliers?|vendors?|partenaires?|partners?|soci[ée]t[ée]s? .*|[ée]quipes?|teams?|enqu[êe]te|investigation|police|cnil|ico|sites?|websites?|plateformes?|platforms?|applications?|apps?|part|parts|partie|rest|reste|contents?|contenus?|copies?|copie|backups?|sauvegardes?|laptop|ordinateur|clé usb|usb stick|folders?|lists?|listes?|formulaires?|forms?|contacts?|coordonn[ée]es|excuses|apolog(?:y|ies)|regrets?|confiance|trust|s[ée]curit[ée]|security|confidentialit[ée]|privacy)(?:\s.*)?$/iu;
const yours = /^(?:vos|votre|your)\s\p{L}/iu;
// Leftovers of a cut sentence, which name nothing.
const debris =
  /^(?:dont|which|what|whether|tout|suite|also|aussi|yours|both|based|out|taken|leaked|exposed|scraped|first|heads|donc|so|as|one|cher|chère|chers|hi|compromise?|january|janvier|february|février|march|mars|april|avril|may|mai|june|juin|july|juillet|august|août|september|septembre|october|octobre|november|novembre|december|décembre|never|l['’]une?)(?![\p{L}])|^\p{L}+ed$/iu;
// What a letter gives or asks for, rather than data that were held.
const errand =
  /(?<!\p{L})(?:codes?|vie privée|private life|membership|enrol?lment|activation|rights?|notices?|identity|consumer|circumstances|monitoring|services|authorities|permission|colis|agence|questions?|signalement|complaint|steps?|avis|réponse|demande)(?!\p{L})/iu;
const belongings =
  /(?<![\p{L}'’])(?:vos|votre|your)\s[\p{L}\p{N}'’ -]{3,60}?(?=\s(?:ont|a|sont|est|était|étaient|avaient|avait|figur\p{L}+|were|was|has|have|had|may|might|could|is|are|n['’]|peu\p{L}+|pourr\p{L}+)(?!\p{L})|[.,;:!?()\n]|$)/giu;
export function unread(text: string): Unread[] {
  const known = spans(text);
  const named = (a: number, b: number) =>
    known.some((s) => s.start < b && s.end > a);
  const out: Unread[] = [];
  const zones = blocks(text).filter((b) => !b.advice);
  let listing = false;
  for (const { start, end } of zones) {
    const sentence = text.slice(start, end);
    const bullet = /^\s*(?:[-–—*•>]|\d+[.)])\s+/.test(sentence);
    // A bullet belongs to the sentence that announced the list.
    const told = reports.test(sentence);
    if (!bullet) listing = told || /:\s*$/.test(sentence);
    if (!told && !(bullet && listing)) continue;
    const cuts = [...sentence.matchAll(separators)];
    const members: Unread[] = [];
    let from = 0;
    for (const cut of [...cuts, undefined]) {
      const to = cut ? cut.index : sentence.length;
      members.push({
        start: start + from,
        end: start + to,
        words: sentence.slice(from, to),
      });
      from = cut ? to + cut[0].length : to;
    }
    // Without a neighbour that is data, this is probably not a list of data.
    const bare = members.filter(
      (m) => named(m.start, m.end) && m.words.trim().split(/\s+/).length < 5,
    ).length;
    if (!bare && !bullet) continue;
    for (const m of members) {
      if (named(m.start, m.end)) continue;
      let words = m.words.replace(/^[\s\-–—*•>.\d]+|[\s.!?"»”]+$/gu, "");
      // "The copy contained your ..." or "... were stolen": keep the noun part.
      const inside = words.match(
        /(?:^|\s)((?:vos|votre|your)\s[\p{L}\p{N}'’ -]+)$/iu,
      );
      if (clause.test(words) && inside) words = inside[1];
      words = words
        .replace(relative, "")
        .replace(
          /\s(?:ont|a|sont|est|was|were|have|has|may|could|might|n['’]).*$/iu,
          "",
        )
        .replace(/[.!?"»”]+$/u, "")
        .trim();
      const n = words.split(/\s+/).length;
      if (words.length < 4 || n > 8 || /\d{2}/.test(words)) continue;
      if (clause.test(words) || general.test(words)) continue;
      if (debris.test(words) || /["“«<>]/.test(words)) continue;
      // Said to be the reader's own, or one member of a real list of data.
      if (!yours.test(words) && !(bullet && n < 7) && bare < 3) continue;
      if (!yours.test(words) && /^\p{Lu}\p{Ll}+ (?:\p{Lu}|&)/u.test(words))
        continue;
      const at = text.indexOf(words, m.start);
      if (at < 0) continue;
      out.push({ start: at, end: at + words.length, words });
    }
  }
  // Whatever is said to be the reader's own and taken, in a sentence where no
  // data was recognized: "Your vault was emptied" must not pass in silence.
  for (const statement of understand(text)) {
    const { start, end } = statement;
    if (!tells(text, statement)) continue;
    if (named(start, end) || out.some((u) => u.start < end && u.end > start))
      continue;
    for (const m of text.slice(start, end).matchAll(belongings)) {
      const words = m[0].replace(relative, "").trim();
      if (words.split(/\s+/).length > 8 || general.test(words)) continue;
      if (debris.test(words) || errand.test(words)) continue;
      const at = start + m.index;
      // Outside a plain report, only the subject of the event counts.
      if (
        statement.role === "context" &&
        !/^\s(?:ont|a|sont|est|avai(?:t|ent)|étai(?:t|ent)|were|was|has|have|had|is|are)(?!\p{L})/iu.test(
          text.slice(at + words.length, end),
        )
      )
        continue;
      out.push({ start: at, end: at + words.length, words });
    }
  }
  return out.filter(
    (u, i) =>
      out.findIndex((v) => v.words.toLowerCase() === u.words.toLowerCase()) ===
      i,
  );
}
