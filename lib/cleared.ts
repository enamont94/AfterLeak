/**
 * May a denial be offered as "this data was spared"? Believing it wrongly is
 * the costliest error of the whole tool. So the burden of proof is reversed:
 * the suggestion is made only for a plain denial, about this data, about the
 * reader, still standing at the end of the text. Anything else gets a neutral
 * question.
 */
type Place = { start: number; end: number };
const w = (s: string, flags = "iu") =>
  new RegExp(`(?<!\\p{L})(?:${s})(?!\\p{L})`, flags);

/** "Everything but", "except": what follows is the opposite of the rest. */
const exception = w(
  "(?:[àa] l['’])?exceptions? (?:of|des?|du|d['’]|faite)|except(?:ing|ed)?(?: for)?|except[ée]e?s?|sauf|hormis|hors(?! (?:de cause|d['’]atteinte|de port[ée]e|service|ligne|de danger))|mis(?:es?)? [àa] part|[àa] part|en dehors (?:des?|du|d['’])|outre|apart from|aside from|other than|autres? que|save for|barring|bar|excluding|not counting|(?:everything|all|anything|nothing|none|tout) (?:else )?but|si ce n['’]est|exclusion (?:of|des?|du)",
);
/** "Not spared", "no longer safe", "failed to protect": a loss, said politely. */
const safety =
  "[ée]pargn|[ée]chapp|indemne|intact|s[ée]curi|s[ûu]rs?(?!\\p{L})|abri|prot[ée]|pr[ée]serv|confidentiel|secret|priv[ée]|hors d['’]atteinte|hors de port[ée]e|rest[ée]|demeur|spare|safe|secur|escap|remain|stay|kept|keep|protect|preserv|confidential|private|unaffected|untouched|unharmed|immune|avoid|prevent|sav[ei]";
const refuse =
  "\\p{L}*n['’]t|not|never|no longer|cannot|unable|fail(?:s|ed|ure)?|pas|plus|jamais|gu[èe]re|aucunement|nullement|incapables?|[ée]chou[ée]\\p{L}*|impossible|neither|nor|none|no|nothing|aucun\\p{L}*|rien|nul(?:le)?";
const step =
  "(?:[ ,]+(?!(?:and|et|or|ou|but|mais|as|car|because|since|puisque|they|ils|elles|it|which|qui|therefore|donc)(?!\\p{L}))[\\p{L}\\p{N}'’()-]+){0,7}?";
const unsafe = w(
  `(?:${refuse})${step}[ ,]+(?:[ln]['’]|d['’])?(?:${safety})\\p{L}*`,
);
/** Told of an earlier belief, or taken back. */
const before = w(
  "nous (?:vous )?(?:l['’])?(?:avions|pensions|croyions|estimions|indiquions|[ée]crivions|annoncions|disions|affirmions|assurions|supposions|consid[ée]rions)|on (?:pensait|croyait|disait)|(?:il )?(?:semblait|paraissait|avait [ée]t[ée] (?:dit|indiqu[ée]|annonc[ée]|[ée]crit))|vous (?:aviez [ée]t[ée]|a (?:d['’]abord )?[ée]t[ée]) (?:inform|avis|dit|indiqu|annonc)\\p{L}*|contrairement [àa]|contrary to|unlike what|we (?:had |have )?(?:first |previously |initially |originally |earlier |once |wrongly |mistakenly )*(?:said|wrote|told|reported|stated|believed|thought|indicated|assumed|announced|assured|advised|informed|understood|considered)|(?:you were|had been|was|were) (?:first |previously |initially |originally )?(?:told|informed|thought|believed|reported|said|advised)|it (?:seemed|appeared|was thought)|(?:our|the|notre|le|la) (?:first|earlier|previous|initial|prior|last|premi[èe]re?|pr[ée]c[ée]dente?|derni[èe]re?) (?:\\p{L}+ )?(?:notice|message|letter|statement|e-?mail|update|avis|courrier|communiqu[ée]|lettre|mail|annonce|information)",
);
/** True for others, or another time. The reader may be the exception. */
const others = w(
  "(?:most|many|some|other|majority|several|few|half) (?:of )?(?:the |our |these |those )?(?:customers?|clients?|users?|people|patients?|members?|accounts?|employees?|others|recipients?)|(?:pour )?(?:la plupart|la majorit[ée]|beaucoup|certaine?s|d['’]autres|une partie|quelques|plusieurs|la moiti[ée]) (?:des? |d['’]|de (?:nos|vos) )?(?:clients?|utilisateurs?|personnes?|patients?|membres?|comptes?|salari[ée]s?|adh[ée]rents?|usagers?|assur[ée]s?|abonn[ée]s?|autres)|(?:sauf|except(?: for)?|but|hormis) (?:vous|you|yours|(?:le )?v[ôo]tre|le v[ôo]tre)|(?:in|during|by|lors de|pendant|en) (?:the |our |l['’]|notre )?(?:\\p{L}+ )?(?:(?:incident|breach|attack|attaque|fuite|piratage) (?:of |de |d['’]|du )?)?(?:19|20)\\d\\d(?: (?:incident|breach|attack|one))?",
);
/** A denial of the denial, or a loss told in the same breath. */
const undone = w(
  "(?:wrong|false|untrue|incorrect|inaccurate|misleading|premature|impossible|faux|inexact|erron[ée]|trompeur) (?:to |de |d['’])?(?:say|claim|state|think|believe|dire|affirmer|penser|croire|[ée]crire)|(?:rien|nothing|no (?:evidence|proof|sign|indication|guarantee)|aucun\\p{L}* (?:preuve|[ée]l[ée]ment|garantie|signe|indice)) .{0,40}?(?:que|qu['’]|that|to (?:suggest|indicate|show)) .{0,120}?(?:pas|not|n['’]t|aucun\\p{L}*)|(?:exclu|excluded|ruled out|douteux|doubtful|unlikely|peu probable) (?:que|qu['’]|that)|(?:entre|dans|in|into) (?:les |the )?(?:\\p{L}+ )?(?:mains|hands)|for (?:the )?(?:others|rest)|sans (?:oublier|compter|parler|omettre|exception)|not (?:to mention|only)|without (?:forgetting|exception)|non seulement|pas (?:seulement|uniquement)|pour (?:les autres|le reste)",
);
/** The next sentence turns it round: "In fact, they were." */
const reversal =
  /^\s*(?:en (?:r[ée]alit[ée]|fait)|in (?:fact|reality|truth)|actually|finalement|malheureusement|h[ée]las|unfortunately|sadly|however|cependant|toutefois|pourtant|or(?=[, ])|mais|but|yet|depuis|since)(?!\p{L})(?![^.!?\n]{0,120}(?<!\p{L})(?:not|n['’]t|ne|n['’]\p{L}+|aucun\p{L}*|no|none|jamais|never)(?!\p{L}))|(?:pas|plus|not|no longer|n['’]t)(?: \p{L}+)? (?:le |the )?(?:cas|case|true|vrai|correct|exact)(?!\p{L})|(?<!\p{L})(?:erreurs?|errors?|erron[ée]\p{L}*|inexact\p{L}*|inaccurate|incorrect|wrong|mistaken?|faux|fausses?|untrue|d[ée]menti\p{L}*|r[ée]vis\p{L}+|rectifi\p{L}*|corrig\p{L}*|se trompai\p{L}*|tromp[ée]s?)(?!\p{L})|(?<!\p{L})(?:ils|elles|il|elle|they|it|those|these|ceux-ci|celles-ci|the latter)(?: \p{L}+){0,3}? (?:l['’](?:ont|a|[ée]tai(?:en)?t|est|sont)|were(?=\s*[.!,;]|$)|was(?=\s*[.!,;]|$)|did(?=\s*[.!,;]|$)|(?:ont|a) (?:bien |aussi |[ée]galement )?[ée]t[ée]|sont bien|est bien|(?:were|was|have been|had been|has been) (?:in fact |also |indeed |actually )?(?:taken|stolen|copied|accessed|exposed|leaked|involved|affected|included|compromised|in |part|among)|figur\p{L}+|(?:faisai|fai|fon)\p{L}* partie)|(?<!\p{L})(?:vous (?:faites|[êe]tes|en (?:faites|aviez|avez))|you (?:are|were|had|did)|your(?:s| account| file)|votre (?:compte|dossier) (?:en |fait|est)|le v[ôo]tre)(?!\p{L})(?![^.!?\n]{0,60}(?<!\p{L})(?:(?:not|n['’]t|pas)(?! (?:one|l['’]un|parmi|among|de ceux))|aucun\p{L}*|rien|nothing)(?!\p{L}))[^.!?\n]{0,60}(?:partie|among|one of|parmi|autres|others|part of|except|concern|affect|si|so|did|had|une?)(?!\p{L})|(?:celui|celle|this|the (?:second|new|latest) one)(?:-ci)?,? (?:si|oui|did|was|were|does)(?!\p{L})|(?:in|for|pour|dans|lors de) (?:this|cette|celle|celui|ce) ?(?:one|time|fois|-ci|case|cas)?(?!\p{L})[^.!?\n]{0,40}(?:were|was|did|l['’]\p{L}+|bien|oui|yes)|(?<!\p{L})(?:has|have|a|ont) (?:since|depuis|now|finally|finalement) (?:found|shown|established|[ée]tabli|montr[ée]|r[ée]v[ée]l[ée])|(?:montre|r[ée]v[èe]le|shows?|found|established|confirm\p{L}*|prouve|[ée]tabli\p{L}*) (?:que|qu['’]|that) (?:ils?|elles?|they|it|ce|ces|this|those)(?!\p{L})(?! (?:n['’e]|(?:was|were|had|did)(?: not|n['’]t)))/iu;

/** Words looked at on each side: a sentence is rarely longer. */
const reach = 500;
/** The sentences that name the item, each once. A hostile text has thousands. */
function around(text: string, at: readonly Place[]) {
  const out: { from: number; to: number; start: number }[] = [];
  let last = -1;
  for (const { start, end } of [...at].sort((a, b) => a.start - b.start)) {
    if (start < last) continue;
    const head = text.slice(Math.max(0, start - reach), start),
      tail = text.slice(end, end + reach);
    const cut = Math.max(
      head.lastIndexOf("\n"),
      ...[". ", "! ", "? "].map((x) => head.lastIndexOf(x)),
    );
    const stop = /[.!?](?=\s|$)|\n/.exec(tail);
    last = end + (stop ? stop.index + 1 : tail.length);
    out.push({ from: start - head.length + cut + 1, to: last, start });
    if (out.length === 20) break;
  }
  return out;
}
const following = (text: string, to: number) =>
  /^\s*[^.!?\n]{1,300}[.!?]?/u.exec(text.slice(to))?.[0] ?? "";

/** Exceptions bear on what comes just after them, before the main verb. */
function excepted(head: string) {
  const hits = [...head.matchAll(new RegExp(exception.source, "giu"))];
  const last = hits.at(-1);
  if (!last) return false;
  const between = head.slice(last.index + last[0].length);
  return !/(?<!\p{L})(?:a|ont|est|sont|[ée]tai(?:en)?t|was|were|has|have|had|is|are|n['’]\p{L}+|ne)(?!\p{L})/iu.test(
    between,
  );
}
/** Why the denial cannot be trusted as it stands, or nothing. */
export function contested(text: string, at: readonly Place[]) {
  return around(text, at).some(({ from, to, start }) => {
    const sentence = text.slice(from, to);
    return (
      excepted(text.slice(from, start)) ||
      unsafe.test(sentence) ||
      before.test(sentence) ||
      others.test(sentence) ||
      undone.test(sentence) ||
      reversal.test(following(text, to))
    );
  });
}
/** The sentence that answers an earlier statement must be quoted with it. */
export function sequel(text: string, at: readonly Place[]) {
  for (const { from, to } of around(text, at)) {
    const next = following(text, to).trim();
    if (next && (before.test(text.slice(from, to)) || reversal.test(next)))
      return next.replace(/\s+/g, " ");
  }
  return "";
}
