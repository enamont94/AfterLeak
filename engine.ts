import { mentions, taxonomy } from "./taxonomy.ts";
export { taxonomy, taxonomyVersion } from "./taxonomy.ts";
export type Status =
  | "CONFIRMED_EXPOSURE"
  | "POSSIBLE_EXPOSURE"
  | "EXPLICITLY_EXCLUDED"
  | "UNKNOWN"
  | "CONTRADICTORY_INFORMATION";
export type Finding = {
  id: string;
  group: number;
  status: Status;
  evidence: string;
  confidence: "high" | "medium" | "low";
  reason: string;
  reasonEn: string;
  ruleId: string;
};
const confirmed = "CONFIRMED_EXPOSURE",
  possible = "POSSIBLE_EXPOSURE",
  excluded = "EXPLICITLY_EXCLUDED",
  unknown = "UNKNOWN",
  conflict = "CONTRADICTORY_INFORMATION";
const explanations: Record<Status, [string, string]> = {
  [confirmed]: [
    "Le texte indique une exposition. Vérifiez auprès de l’organisme.",
    "The notice reports exposure. Check with the organization.",
  ],
  [possible]: [
    "Le texte évoque une possibilité. Demandez confirmation.",
    "The wording suggests possible exposure. Ask for confirmation.",
  ],
  [excluded]: [
    "Le passage indique que cette donnée est épargnée.",
    "This passage says the data was unaffected.",
  ],
  [unknown]: [
    "Simple mention ou formulation insuffisante. Vérifiez le contexte.",
    "Mention only or insufficient information. Check the context.",
  ],
  [conflict]: [
    "Les passages divergent. Demandez une clarification.",
    "The statements disagree. Request clarification.",
  ],
};
function normalize(s: string) {
  return s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/\p{M}/gu, "")
    .replace(/œ/g, "oe")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}
const affirmative =
  /\b(?:affecte\w*|concerne\w*|touche\w*|expos(?:e\w*|ition)|consulte(?:e|es|s)?|accede\w*|derobe\w*|copie(?:e|es|s)?|divulgu\w*|publie\w*|diffuse\w*|compromi\w*|fuites?|fuitees?|revele\w*|pirate\w*|vole\w*|soutire\w*|exfiltr\w*|partage\w*|telecharge\w*|recupere\w*|subtilise\w*|obtenu\w*|intercepte\w*|transmis\w*|devoile\w*|acces (?:illicite|non autorise|frauduleux)|eu acces|pris connaissance|compromission|perdu\w*|acces a vos|did not affect|didn t affect|were released|was released|publicly accessible|unauthori[sz]ed export|divulgation de|breached|leak(?:ed|s)?|compromised|accessed|disclosed|revealed|exfiltration|theft of|download of|viewed|exposed|exposure|stolen|stole|taken|copied|shared|downloaded|published|affected|involved|impacted|intercepted|obtained|read|retrieved|unauthori[sz]ed access|gained access|able to access|had access to|access to your|made public|rendu\w* (?:public|publiqu|visible)\w*)\b/;
const unconfirmed =
  /\b(?:aucun\w* (?:preuve|indication|indice|trace)|pas de (?:preuve|trace|confirmation)|no (?:evidence|proof|sign|indication|confirmation)|(?:cannot|can t|unable to|not able to|could not) confirm|pas (?:en mesure de )?confirmer|ignorons|ne savons pas|incertain\w*|pas de certitude|indetermine\w*|impossible de confirmer|(?:does not|doesn t|did not|didn t) (?:say|specify|clarify|state) whether|no indication|no reason to believe|yet to confirm|still investigating whether|we do not know|unable to determine|reste ouverte|remains unresolved|unknown|inconnu\w*|reste a (?:verifier|confirmer)|unclear|not confirmed|non confirme\w*|non etabli\w*)\b/;
const advice =
  /\b(?:par precaution|(?:change|changer|modifiez|modifier|verifiez|renouvelez|renouveler|reinitialisez|reinitialiser|changez|surveillez|update|reset|rotate|check|monitor|replace) (?:tous |all )?(?:votre|vos|le|les|la|your|the)|as a precaution|revoke your|recommend\w*|recommand\w*|conseillons|do not share|never share|avoid sharing|ne communiquez|ne partagez|contactez nous|contact us|will never|vous invitons)\b/;
const uncertainty =
  /\b(?:peut etre|serai\w*|vraisemblablement|doute\w* (?:sur|subsiste\w*)|sans certitude|pourrai\w*|aurai\w*|susceptible\w*|eventuel\w*|ont pu|a pu|peuvent|potentiel\w*|possib\w*|n excluons pas|ne peut etre exclu\w*|pas exclu|pas ecarte\w*|ne pouvons exclure|risque de|probabl\w*|peut avoir|auraient|semble\w*|may|might|potentially|could|potential\w*|suspect\w*|likely|cannot be ruled out|cannot rule out|can t rule out|can t exclude|cannot exclude|not ruled out|perhaps|if|si)\b/;
const protectedTerms =
  /\b(?:exclude|excludes|unaffected|uncompromised|unexposed|untouched|unimpacted|(?:remain\w*|stay\w*|is|are|were|was) (?:fully )?(?:safe|secure)|excluded|epargne\w*|hors (?:de |du )?perimetre|exclu(?:s|e|es)?|intact\w*|a l abri|a l ecart|(?:remain\w*|stay\w*|are|were) (?:fully )?(?:protected|private|confidential)|outside (?:the )?scope|(?:est |sont )?(?:reste|demeure)\w* confidentiel\w*|(?:rest\w*|demeur\w*|sont|est) (?:bien )?protege\w*)\b/;
const denial =
  /\b(?:n (?:ont|a|avaient|avait|est|etaient|etait|auraient|aurait)|ne (?:sont|seraient|seront|figurent|font|contient|concerne|comprend|touche|s agi\w*|faisaient|figure|comport\w*|sembl\w*|fait)) (?:\w+ ){0,3}(?:pas|jamais|nullement|aucun\w*)\b|\b(?:pas de|aucun\w*|jamais|non|sans|pas d|not|never|no|weren t|wasn t|didn t|haven t|hasn t|isn t|aren t|neither|except|sauf|excluding|hormis|excepte\w*)\b/;
// Distinguish exposure predicates from the property of being public by design.
// For broad verbs such as "received", require an unauthorized audience.
const disclosure =
  /\b(?:(?:ete|ete aussi|avons|a|ont|seraient|etre|sont|est) (?:communique[es]*|extrait[es]*)|extraction (?:frauduleuse|illegitime|non autorisee)|(?:a|ont|ete|etre|aurait|avons|pu) (?:lu[es]*)|(?:a|ont) (?:peut etre )?lu[es]*|(?:have|had|has) seen|captured|(?:at no point|never) .{0,80}access)\b/;
const disclosureContext =
  /\b(?:sans (?:accord|autorisation|consentement|permission|connexion|identification)|without (?:consent|permission|authorization|authorisation)|(?:wrong|unintended|unauthori[sz]ed) (?:address|party|household|recipient|person|customer)|mauvais(?:e)? (?:destinataire|adresse|client)|par erreur|by mistake|accidental\w*|par inadvertance|a (?:tous|d autres|un autre|des tiers)|public (?:site|dashboard|page)|printing error)\b/;
const visibility =
  /\b(?:sent|received|joint[es]*|showed|shown|see|displayed|envoye\w*|affiche\w*|visible\w*|accessible\w*|publics?|publiques?|consultable\w*)\b/;
const possibilityOfExposure =
  /\b(?:ne (?:peut|pouvons|pouvait) (?:pas )?(?:exclure|ecarter)|ne plus etre confidentiel\w*|doute\w* (?:sur|subsiste\w*))\b/;
const explicitScopeDenial =
  /\b(?:ecarte\w* (?:toute? |une |la |le )?(?:fuite|exposition|acces|compromission)|(?:can|able to) (?:now )?rule out|ruled out|outside (?:the )?scope|at no point)\b/;
function classify(s: string, question: boolean): Status {
  // Negating a safeguard does not negate a later theft.
  s = s.replace(
    /\b(?:n (?:a|ont|avait|avaient|etait|etaient|est)|ne (?:sont|seront)|was|were) (?:pas|not) (?:ete )?(?:chiffr\w*|protege\w*|encrypted|protected) (?:and|et) /g,
    " ",
  );
  if (!s || unconfirmed.test(s) || question) return unknown;
  if (/^not all\b/.test(s)) return unknown;
  if (
    possibilityOfExposure.test(s) ||
    /\b(?:unable to|not able to|could not|cannot|can t) (?:yet )?rule out\b/.test(
      s,
    )
  )
    return possible;
  if (explicitScopeDenial.test(s) && !uncertainty.test(s)) return excluded;
  const event =
    affirmative.test(s) ||
    disclosure.test(s) ||
    (visibility.test(s) &&
      (disclosureContext.test(s) ||
        uncertainty.test(s) ||
        /\brendu\w*\b/.test(s)));
  if (
    /\b(?:n excluons pas|ne peut etre exclu\w*|pas exclu|pas ecarte\w*|ne pouvons exclure|cannot be ruled out|cannot rule out|can t rule out|can t exclude|cannot exclude|not ruled out)\b/.test(
      s,
    )
  )
    return possible;
  if (advice.test(s) && !event) return unknown;
  if (/\bni [a-z0-9 ]{1,100} ni\b/.test(s) && event) return excluded;
  if (
    /\bnot (?:protected|safe|secure)|pas (?:ete )?(?:protege|securise)\w*\b/.test(
      s,
    ) &&
    !event
  )
    return unknown;
  if (protectedTerms.test(s) && !uncertainty.test(s) && !denial.test(s))
    return excluded;
  if (
    /^(?:sauf|a l exception|except|excluding|hormis|excepte\w*|a l exception|hors perimetre|non concerne\w*|pas les|pas de|not |no |excluded )\b/.test(
      s,
    ) &&
    !advice.test(s)
  )
    return excluded;
  if (
    denial.test(
      s
        .replace(
          /\bsans (?:les? |nos |vos )?autres? (?:champs?|donnees?|informations?)\b/g,
          "",
        )
        .replace(
          /\b(?:sans (?:accord|autorisation|consentement|permission|connexion|certitude|identification)|non autorise\w*|non securise\w*|not only|non seulement)\b/g,
          "",
        ),
    ) &&
    (event ||
      /\b(?:includ\w*|contain\w*|collect\w*|store\w*|conserve\w*|stocke\w*|part of|figurait|figuraient|contenait|contenaient|faisait partie|faisaient partie|compren\w*|figure\w*|fait partie|font partie|contient|dans le perimetre)\b/.test(
        s,
      ))
  )
    return excluded;
  if (advice.test(s) && !/(?:were|been|ete|ont|sont|was|are|avons) /.test(s))
    return unknown;
  if (/\bcould (?:see|view|access)\b/.test(s) && disclosureContext.test(s))
    return confirmed;
  if (
    uncertainty.test(s) &&
    (event ||
      /\b(?:include\w*|contenir|comprendre|breach|implique\w*)\b/.test(s))
  )
    return possible;
  if (event) return confirmed;
  return unknown;
}

function explanation(status: Status, s: string) {
  const [fr, en] = explanations[status];
  if (status !== confirmed && status !== possible) return [fr, en];
  if (/\b(?:exfiltr\w*|derobe\w*|stolen|vole\w*)\b/.test(s))
    return [
      fr + " Mention de vol ou d’exfiltration.",
      en + " Theft or exfiltration mentioned.",
    ];
  if (/\b(?:consulte\w*|viewed|acces|accessed)\b/.test(s))
    return [
      fr + " Une consultation ne prouve pas une extraction.",
      en + " Access alone does not establish extraction.",
    ];
  return [fr, en];
}

// Do not split lists joined by commas or “and” unless there are separate statements.
function split(raw: string): string[] {
  const parts = raw.split(
    /(?:[,;]\s*|\s+)(?=(?:mais|sauf|hormis|except(?:e|é|ing)?|excluding|whereas|while|however|but|pourtant|cependant|en revanche|contrairement|à l.exception|tandis que)\b)/iu,
  );
  return parts.flatMap((part) => {
    const pieces = part.split(/(?:[,;]\s*|\s+(?:and|et)\s+)/iu);
    const groups: string[] = [];
    let last = 0,
      start = 0,
      predicate = false;
    for (const piece of pieces) {
      const at = part.indexOf(piece, last);
      const clean = normalize(piece);
      if (
        affirmative.test(clean) ||
        disclosure.test(clean) ||
        explicitScopeDenial.test(clean) ||
        protectedTerms.test(clean) ||
        advice.test(clean) ||
        denial.test(clean)
      ) {
        if (predicate && mentions(clean).length) {
          groups.push(part.slice(start, at));
          start = at;
        }
        predicate = true;
      }
      last = at + piece.length;
    }
    groups.push(part.slice(start));
    return groups;
  });
}
// Map the folded tokens back to UTF-16 offsets when long passages need cropping.
function originalOffsets(raw: string) {
  const positions: number[] = [];
  let pos = 0,
    space = false;
  for (const char of raw) {
    for (const out of char
      .normalize("NFKD")
      .toLowerCase()
      .replace(/\p{M}/gu, "")
      .replace(/œ/g, "oe")) {
      if (!/[a-z0-9]/.test(out)) {
        space = true;
        continue;
      }
      if (space && positions.length) positions.push(pos);
      space = false;
      positions.push(pos);
    }
    pos += char.length;
  }
  return positions;
}
const max = 30000;
export function analyze(text: string): Finding[] {
  const found = new Map<string, Finding>();
  let heading = "";
  // The input field enforces the same upper bound. Only short evidence is kept.
  for (const line of text
    .slice(0, max)
    .split(/(?<=[.!?])(?:\s+|(?=[A-Z]))|[\r\n]+/u)) {
    const raw = line.trim();
    if (!raw) continue;
    if (
      (/[:：]$/.test(raw) ||
        /^(?:(?:exposed|compromised|leaked|affected|excluded) (?:fields|information|data|details)|(?:informations|donnees|champs) (?:expose|concerne|affecte|exclu)\w*)$/i.test(
          normalize(raw),
        )) &&
      raw.length < 170 &&
      !mentions(normalize(raw)).length
    ) {
      heading = raw;
      continue;
    }
    if (
      heading &&
      /[.!?]$/.test(raw) &&
      !/^[-•*]/.test(raw) &&
      raw.split(/\s+/).length > 5
    )
      heading = "";
    let previousStatus: string = unknown;
    for (const part of split(raw)) {
      const clean = normalize(part);
      if (clean.length < 2) continue;
      const context = heading ? normalize(heading) + " " + clean : clean;
      const exception =
        /^(?:sauf|hormis|except|excluding|excepte|a l exception)\b/.test(clean);
      const status: Status =
        exception && previousStatus === excluded
          ? confirmed
          : classify(context, part.trim().endsWith("?"));
      previousStatus = status;
      const [reason, reasonEn] = explanation(status, context);
      let offsets: number[] = [];
      const hits = mentions(clean);
      if (hits.length && part.length > 200) offsets = originalOffsets(part);
      for (const hit of hits) {
        const { id, group } = taxonomy[hit.index];
        const prev = found.get(id);
        const start =
          part.length <= 200 ? 0 : Math.max(0, offsets[hit.start] - 70);
        const evidence =
          (heading ? heading.slice(0, 100) + "\n" : "") +
          part.slice(start, start + 200).trim();
        if (prev) {
          if (
            prev.status === conflict ||
            prev.status === status ||
            status === unknown
          )
            continue;
          if (
            prev.status === excluded ||
            (status === excluded && prev.status !== unknown)
          ) {
            found.set(id, {
              ...prev,
              status: conflict,
              evidence: prev.evidence + " […] " + evidence,
              confidence: "low",
              reason: explanations[conflict][0],
              reasonEn: explanations[conflict][1],
            });
            continue;
          }
          if (prev.status === confirmed) continue;
        }
        found.set(id, {
          id,
          group,
          status,
          evidence,
          confidence:
            status === unknown
              ? "low"
              : status === possible
                ? "medium"
                : "high",
          reason,
          reasonEn,
          ruleId: "AL2-" + id,
        });
      }
    }
  }
  return [...found.values()];
}
