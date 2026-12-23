import type { Span } from "./spans.ts";
/**
 * What each sentence of a notice does. A data name is not a claim: the same
 * word can be reported, spared, only possible, part of an advice, of a past
 * statement since corrected, or of a story about the organisation itself.
 *
 * Nothing here decides alone. The roles choose which sentences the reader must
 * weigh, and serve as a second opinion on what it answers: see `judge.ts`.
 */
export type Role =
  | "reported"
  | "possible"
  | "excluded"
  /** Several of the above in one sentence: only the reader can sort them. */
  | "mixed"
  /** The organisation says that it does not know. */
  | "open"
  | "advice"
  /** "If you reused it elsewhere": true for some readers only. */
  | "hypothesis"
  /** What an earlier message said, before a correction. */
  | "history"
  | "question"
  | "context";
export type Statement = { start: number; end: number; role: Role };

const word = (s: string) =>
  new RegExp(`(?<![\\p{L}])(?:${s})(?![\\p{L}])`, "iu");
const denial = word(
  "n['’]?(?:e |en |y )?(?:a|ont|est|sont|[ée]tai(?:t|ent)|ait|aient|soi(?:t|ent)|figur\\p{L}+|conten\\p{L}+|comport\\p{L}+|concern\\p{L}+) (?:\\p{L}+ )?(?:pas|jamais|aucun\\p{L}*|ni|nullement)|(?:aucun\\p{L}*|ni) .{0,160}?n['’](?:a|ont|est|sont|[ée]tai(?:t|ent)) .{0,20}?(?:[ée]t[ée]|concern|touch|expos|compromis|figur)\\p{L}*|(?:not|never|n['’]t)(?: been| \\p{L}+ly)* (?:accessed|affected|involved|impacted|compromised|exposed|stolen|taken|copied|included?|contain(?:ed)?|leaked|disclosed|part of|(?:in|on|among) (?:the|that|those|these|it|there)|obtained|viewed|acquired|breached)|(?:no|neither|none) .{0,160}?(?:was|were|has been|have been) (?:\\p{L}+ly )?(?:accessed|affected|involved|impacted|compromised|exposed|stolen|taken|copied|included|leaked|disclosed|obtained|viewed|acquired|breached|in|on|among|part of)|hors de cause|[àa] l['’]abri|(?:rest[ée]\\p{L}* |demeur\\p{L}* )(?:intact|prot[ée]g|confidentiel|s[ûu]r)\\p{L}*|(?:sont|est|(?:ont|a) [ée]t[ée]) (?:[ée]pargn[ée]|intact)\\p{L}*|(?:was|were|is|are|remains?) (?:unaffected|untouched|spared|safe)|non (?:concern|touch|atteint|expos|compromis|affect)\\p{L}*|not (?:affected|involved|exposed|compromised)",
);
const exposure =
  "vol[ée]|d[ée]rob[ée]|copi[ée]|consult[ée]|expos[ée]|divulgu[ée]|compromis|exfiltr[ée]|extrait|fuit[ée]|t[ée]l[ée]charg[ée]|publi[ée]|diffus[ée]|acc[ée]d[ée]|stolen|taken|copied|accessed|exposed|disclosed|compromised|exfiltrated|leaked|downloaded|published|acquired|obtained|viewed|involved|impacted|affected|concern[ée]|touch[ée]";
const assertion = word(
  `(?:a|ont|avai(?:t|ent)|est|sont|[ée]tai(?:t|ent)|was|were|has|have|had|got|been|includes?|included|contained|contenai(?:t|ent)|comprenai(?:t|ent)|comprend|comprennent) .{0,60}?(?:${exposure})\\p{L}{0,3}|(?:includes?|included|contained|contenai(?:t|ent)|comprennent|s['’]agit)|(?:${exposure})\\p{L}{0,3}`,
);
const maybe = word(
  "(?<!(?:in|\\d|of|since|until|early|late) )may(?! \\d)|might|could|potential(?:ly)?|possibly|possible|suspected|likely|peut[- ]?[êe]tre|peu(?:t|vent)|p(?:u|ourrai(?:t|ent))|potentiel\\p{L}*|susceptibles?|[ée]ventuel\\p{L}*|probabl\\p{L}*|soup[çc]onn\\p{L}*|n['’]est pas exclu|cannot rule out|can['’]t rule out",
);
const open = word(
  "(?:ne (?:pouvons|sommes)|n['’]avons|sans pouvoir|impossible|[àa] ce (?:jour|stade).{0,40}rien).{0,60}(?:confirm|affirm|exclu|conclu|garanti|mesure|savoir)\\p{L}*|(?:v[ée]rifications?|enqu[êe]te|analyses?) .{0,30}(?:en cours|se poursui\\p{L}+)|(?:cannot|can['’]t|not able to|unable to|not yet) .{0,30}(?:confirm|say|know|determin|establish)\\p{L}*|(?:still|are) (?:checking|investigating|reviewing)|no evidence that",
);
const advice = word(
  "(?:nous (?:vous )?(?:leur )?|vous |leur )?(?:recommand|conseill|invit|rappel|encourag|sugg[ée]r)\\p{L}+ (?:\\p{L}+ )?(?:de|d['’]|[àa]|donc|vivement|[ée]galement|aux?|que)|ne (?:jamais )?(?:communiqu|transmet|donn|partag|r[ée]pond|cliqu|divulgu)\\p{L}*|ne (?:vous )?(?:le |les |la )?demand\\p{L}+ jamais|ne (?:vous )?demandera\\p{L}* jamais|soyez|restez|m[ée]fiez|surveillez|changez|modifiez|v[ée]rifiez|contactez|pensez|signalez|[ée]vitez|we (?:strongly )?(?:recommend|encourage|advise|suggest|urge)|please (?:\\p{L}+ )?(?:change|review|remain|monitor|be|contact|check|reset|update|consider|call|do not|don['’]t)|(?:you (?:should|can|may (?:want|wish|also))|remain vigilant|be (?:wary|alert|careful|suspicious|cautious)|never (?:share|give|send|disclose)|do not (?:share|give|send|reply|click)|don['’]t (?:share|give|send|reply|click)|will never ask|(?:to|and) (?:monitor|review) your)|(?:envoyez|renvoyez|transmettez|saisissez|recopiez|renseignez|t[ée]l[ée]chargez|upload|send us|enter|submit|provide us)",
);
const condition =
  /^[\s•*>–-]*(?:si|if|lorsque|when|unless|dans le cas o[ùu]|where)\b/i;
const earlier =
  /(?:nous (?:vous )?(?:avions|indiquions|[ée]crivions|annoncions)|(?<!\p{L})(?:premier|pr[ée]c[ée]dent)\p{L}{0,3} (?:avis|message|communiqu\p{L}*|courrier|bilan)|we (?:had )?(?:first |previously |initially |originally )?(?:said|wrote|told|reported|stated|believed|indicated)|(?:earlier|previous|first|initial|prior) (?:notice|message|letter|statement|correspondence|possibility))/iu;
const later =
  /(?:mise [àa] jour|rectificatif|erratum|correction|enqu[êe]te (?:close|termin\p{L}*)|finalement|depuis,|d[ée]sormais|en r[ée]alit[ée]|conclusions? d[ée]finitives?|update|corrected|since then|further (?:checks|review|investigation)|final(?:ly)?\b|now (?:know|confirm|completed)|withdraw|contrairement [àa] ce que|contrary to|erroneous|il fallait lire)/iu;

const stripped = new RegExp(
  `${denial.source}(?:(?: \\p{L}+){0,3}? (?:${exposure})\\p{L}{0,3}(?![\\p{L}]))?`,
  "giu",
);
const leftover = word(
  `(?:${exposure})\\p{L}{0,3}|contained|included|mais|but|however|only|sauf|except|seul\\p{L}*|although|bien que|even though`,
);
/** Other ways to say that something happened, which the roles do not settle. */
const mishap = word(
  "(?:pirat|hack|breach|vid[ée]|empti|emptied|sold|bought|achet|purchas|selling|vend|vente|captur|harvest|r[ée]colt|intercept|scrap|aspir|perdu|lost|missing|disparu|retrouv|found|circul|posted|en ligne|online|dark web|ouvert|opened|vu|seen|lus?|read|lisible|readable|visible|transmis|envoy|sent|r[ée]cup[ée]r|obtenu|pris|hame[çc]onn|phish|fuite|leak|mis(?:e|es)? en ligne)\\p{L}{0,4}",
);
/** Does this sentence tell of something that happened to data? */
export const tells = (text: string, { start, end, role }: Statement) =>
  ["reported", "possible", "mixed"].includes(role) ||
  (role === "context" && mishap.test(text.slice(start, end)));
/** Two denials in one sentence assert: nobody can clear an item on that. */
export const twice =
  /(?:\bno|\bnone|\bnobody|\bneither|aucun\p{L}*|\bnul(?:le)?|personne|pas (?:de|un)) .{0,40}?(?:whose|who|which|that|dont|qui|que) .{0,80}?(?:\bnot\b|n['’]t\b|\bpas\b)|not (?:true|correct|the case)|(?:pas|in)exact|pas vrai|\bfaux\b|\bfalse\b/iu;
/** "We could not prevent the theft": the denial bears on the defence. */
export const helpless =
  /(?:\bnot\b|n['’]t\b|\bunable\b|\bfail(?:ed|ure)\b|\bimpossible\b|\bn['’e].{0,24}\bpas\b|incapables?|[ée]chou[ée])[^.!?\n]{0,24}\b(?:prevent|stop|avoid|block|protect|contain|halt|emp[êe]ch|[ée]vit|bloqu|prot[ée]g|arr[êe]t|contenir)/iu;

/** What an earlier letter said, in a text that goes on to correct it. */
export const outdated = (text: string, evidence: string) =>
  earlier.test(evidence) &&
  /(?:inexact|erron[ée]|\berreur|\bfaux\b|\bfausse|rectif|corrig|correction|en r[ée]alit[ée]|finalement|contrairement [àa] ce que|incorrect|inaccurate|\bwrong\b|mistake|in fact|corrected|turned? out|we now know|nous savons (?:maintenant|d[ée]sormais))/iu.test(
    text,
  );

/** Sentences and list lines, with their positions. */
function sentences(text: string) {
  const out: { start: number; end: number; list: boolean }[] = [];
  for (const line of text.matchAll(/[^\n]+/g)) {
    const list = /^\s*(?:[-*•·o–>]|\d{1,2}[.)]|\([a-z\d]\))\s/.test(line[0]);
    for (const part of line[0].matchAll(/.+?(?:[.!?…](?=\s)|$)/g))
      if (part[0].trim())
        out.push({
          start: line.index + part.index,
          end: line.index + part.index + part[0].length,
          list,
        });
  }
  return out;
}
/** What one sentence does, out of its context. */
export function role(s: string): Role {
  const bare = s.trim();
  if (/\?\s*["”»]?$/.test(bare)) return "question";
  const said = assertion.test(bare);
  const denied = denial.test(bare);
  if (advice.test(bare) && !denied) {
    // "Change your password, which was stolen": a claim inside an advice.
    if (!said || !/(?:a|ont|was|were|been) (?:[ée]t[ée] )?\p{L}+/iu.test(bare))
      return "advice";
  }
  if (open.test(bare)) return "open";
  if (condition.test(bare)) return denied || said ? "hypothesis" : "advice";
  if (denied) {
    // What remains once the denial is taken out: "contracts taken, numbers not
    // taken" also reports something, and two denials make an assertion.
    const rest = bare.replace(stripped, " ");
    return leftover.test(rest) || maybe.test(rest) || twice.test(bare)
      ? "mixed"
      : "excluded";
  }
  if (maybe.test(bare)) return said ? "possible" : "context";
  return said ? "reported" : "context";
}
/** The notice as a list of statements, each with its role. */
export function understand(text: string): Statement[] {
  const parts = sentences(text);
  const out: Statement[] = [];
  let head: Role | undefined;
  for (const { start, end, list } of parts) {
    const s = text.slice(start, end);
    let r = role(s);
    // "The following may have been taken:" speaks for the lines below it.
    if (head && (r === "context" || (list && r === "reported"))) r = head;
    else if (!list) head = undefined;
    if (/:\s*$/.test(s) && r !== "context") head = r;
    out.push({ start, end, role: r });
  }
  // A dated correction makes the earlier statements history.
  const turn = out.findIndex(
    (o, i) => i > 0 && later.test(text.slice(o.start, o.end)),
  );
  for (const [i, o] of out.entries()) {
    const s = text.slice(o.start, o.end);
    if (
      earlier.test(s) &&
      !later.test(s) &&
      (turn > i || turn < 0) &&
      i + 1 < out.length
    )
      if (turn > i) o.role = "history";
  }
  return out;
}

const silent = new Set<Role>(["advice", "question", "history"]);
/** Roles of the statements that name an item. */
export function rolesOf(
  statements: Statement[],
  at: { start: number; end: number }[],
) {
  return at.map(
    ({ start, end }) =>
      statements.find((s) => s.start < end && s.end > start)?.role ?? "context",
  );
}
/**
 * The mentions worth weighing: advice, questions and superseded statements are
 * left out, unless nothing else names the item.
 */
export function weigh(text: string, spans: Span[]) {
  const statements = understand(text);
  const roles = rolesOf(statements, spans);
  const kept = new Set(
    spans
      .filter((_, i) => !silent.has(roles[i]) && roles[i] !== "context")
      .map((s) => s.id),
  );
  return spans.filter((s, i) => !silent.has(roles[i]) || !kept.has(s.id));
}
