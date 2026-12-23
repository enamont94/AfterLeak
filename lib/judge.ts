import { analyze, explanations, type Finding, type Status } from "../engine.ts";
import { taxonomy } from "../taxonomy.ts";
import { report, aside, blocks, sort } from "./document.ts";
import { answers, type Reading } from "./reader.ts";
import { spans, unwrap } from "./spans.ts";
import { rolesOf, twice, understand, type Role, tells } from "./understand.ts";
/**
 * A proposal, and whether the person must answer before it counts. Until then
 * the item is never treated as cleared: see `untilAnswered`.
 */
export type Proposal = Finding & {
  check?: boolean;
  /** Named without any claim, for instance in the advice pages. */
  cited?: boolean;
  /** Where the proposal comes from. A person's correction is kept apart. */
  source: "rules" | "model" | "both" | "disagreement" | "catalogue" | "unread";
  /** Where the item is named in the text that was read. */
  at: { start: number; end: number }[];
};
/** Below these probabilities the reader abstains and asks. */
export const thresholds = { exposed: 0.8, excluded: 0.9, noise: 0.9 };
const [confirmed, possible, excluded, unknown, conflict] = answers;

/** What an unanswered question counts as in the plan. Never as "excluded". */
export function untilAnswered(p: Proposal): Status {
  if (!p.check) return p.status;
  return p.status === confirmed ||
    p.status === possible ||
    p.status === conflict
    ? possible
    : unknown;
}

/** The sentences that name an item, quoted from the notice. */
export function passages(text: string, at: { start: number; end: number }[]) {
  const quoted: string[] = [];
  let done = -1;
  for (const { start, end } of [...at].sort((a, b) => a.start - b.start)) {
    if (start < done) continue;
    let from = start,
      to = end;
    while (
      from > 0 &&
      start - from < 200 &&
      !/[.!?]\s|\n\s*\n/.test(text.slice(from - 1, from + 1))
    )
      from--;
    while (
      to < text.length &&
      to - end < 200 &&
      !/[.!?]\s|\n\s*\n/.test(text.slice(to, to + 2))
    )
      to++;
    done = to;
    quoted.push(
      text
        .slice(from, to + 1)
        .replace(/\s+/g, " ")
        .trim(),
    );
    if (quoted.length === 3) break;
  }
  return quoted.join(" […] ");
}

/** Words that can carry a denial. Without one, nothing says "spared". */
const denies =
  /(?<![\p{L}])(?:ne|n['’]\p{L}+|non|ni|pas|aucun\p{L}*|jamais|sans|sauf|except[ée]\p{L}*|hormis|hors|épargn(?!es?(?![\p{L}]))\p{L}*|intact\p{L}*|indemne\p{L}*|not|no|\p{L}+n['’]t|cannot|never|none|neither|nor|without|except\p{L}*|excluding|unaffected|untouched|safe|secure|unharmed|spared|intact|outside|only|seul\p{L}*|uniquement|excluded?|exclue?s?|ko|x)(?![\p{L}])/iu;
/**
 * "It was not encrypted", "without a password": these deny the protection, not
 * the theft. The whole verb goes, so that nothing is left to look like a denial.
 */
const bare =
  /(?<!\p{L})(?:(?:n['’]\p{L}+|ne \p{L}+) )?(?:sans|without|non|pas|jamais|ni|not|never|no|neither|nor|\p{L}{2,6}n['’]t)(?: (?!mais|but)\p{L}+){0,3} (?:chiffr|encrypt|hach|hash|masqu|mask|prot[ée]|protect|crypt|sécuris|secured?(?!\p{L})|redact|sal(?:és?|ées?|t|ted)(?!\p{L})|authenti|permission|autorisation|authori[sz]ation|accord|consent)\p{L}*(?:,? (?:ni|nor|et|and|or|ou) (?:même )?(?:chiffr|encrypt|hach|hash|masqu|mask|sal[ét])\p{L}*)*|(?<!\p{L})(?:sans|without)(?: \p{L}+){0,2} (?:mots? de passe|passwords?)/giu;
const luck = /no such luck|n['’]a pas eu cette chance/i;
/** Quoted, asked, or taken back: the denial may not be the last word. */
const retracts =
  /\?(?:\s|$)|(?:cannot|can['’]t|could not|unable to)(?: \w+)? (?:say|claim|be said|be (?:sure|certain)|confirm|rule out)|(?:ne pouvons|impossible|sans pouvoir|aurions (?:aimé|voulu)).{0,40}(?:affirmer|soutenir|écrire|dire|exclure|garantir|confirmer|certifier)|correction (?:to|of|à|de)|erratum|contrary to what we|contrairement à ce que nous|nous vous avions (?:dit|indiqué|écrit|assuré)|we (?:had )?(?:told|assured) you|\bdisait\b|se trompait|s['’]est trompé|was (?:wrong|mistaken)|by mistake we said/i;
/** "It may have been read" beside a denial: nothing is cleared. */
const perhaps =
  /(?<!n['’])(?<!\p{L})(?:a|ont) (?:peut-être été|pu (?:être|avoir))(?!\p{L})|(?<!\p{L})(?:may|might) (?:\p{L}+ly )?have(?!\p{L})/iu;
/**
 * Why an item read as "excluded" must not even be proposed as such. The
 * question is then asked without suggesting an answer.
 */
export function doubtful(evidence: string, rules?: Status, sure = 1) {
  return (
    sure < thresholds.excluded ||
    rules === confirmed ||
    rules === conflict ||
    !denies.test(evidence.replace(bare, " ")) ||
    luck.test(evidence) ||
    perhaps.test(evidence) ||
    retracts.test(evidence)
  );
}

/** The same sentence also says that something was taken. */
const taken =
  /(?<!\b(?:no|none|neither|nor|aucun\p{L}*|ni)\b[^.;]{0,60})(?:\b(?:ont|a)(?: (?:bel et bien|aussi|également|donc|tous|toutes))? été (?!épargn|protég|sécuris|préserv|avert|inform|prév|modifi|changé|bloqu|corrig|ferm)\p{L}+|\b(?:l['’]a|l['’]ont) été|\bfuité\b|susceptibles? d|comportait|(?:\b(?:was|were|been)|it) (?:\w+ly )?(?:stolen|taken|copied|leaked|exposed|scraped|accessed|exfiltrated|downloaded|read|published|revealed))/iu;
const wide = /^AL3-(?:superseded-)?(?:denial|exception|reference)-/;

const places = (at: { id: string; start: number; end: number }[], id: string) =>
  at.filter((s) => s.id === id).map(({ start, end }) => ({ start, end }));

/**
 * Items no claim was read about. Named in the advice only: shown apart, without
 * a question. Named in the report itself: ask.
 */
function others(text: string, known: Set<string>): Proposal[] {
  const { cited, reported } = sort(text);
  return [
    { at: reported, check: true, cited: false, rule: "AL4-unread-" },
    { at: cited, check: false, cited: true, rule: "AL4-advice-" },
  ].flatMap(({ at, rule, ...kind }) =>
    [...new Set(at.map((s) => s.id))]
      .filter((id) => !known.has(id))
      .map((id): Proposal => ({
        id,
        group: taxonomy.find((x) => x.id === id)!.group,
        status: unknown as Status,
        ...kind,
        source: "unread",
        at: places(at, id),
        evidence: passages(
          text,
          at.filter((s) => s.id === id),
        ),
        confidence: "low",
        reason: explanations.UNKNOWN[0],
        reasonEn: explanations.UNKNOWN[1],
        ruleId: rule + id,
      })),
  );
}

/**
 * Wordings that usually hold another item than the one they name: "your login
 * details" include the password. Said to be exposed, they lead to a question.
 */
const implied: [RegExp, string][] = [
  [
    /(?<!\p{L})(?:identifiants?(?! (?:fiscal|unique|publicit|d['’]appareil|de l['’]appareil))|codes? d['’]acc[èe]s|gestionnaires? de mots de passe|coffres?[- ]forts? (?:de mots de passe|numériques?)|(?:log-?in|sign-?in|log-?on|access|account) (?:credentials?|details|information|info|codes?)|credentials|logins?|password (?:managers?|vaults?))(?!\p{L})/giu,
    "password",
  ],
  [
    /(?<!\p{L})(?:(?:identifiants?|codes?|acc[èe]s) (?:bancaires?|de (?:votre )?banque)|(?:online )?bank(?:ing)? (?:log-?ins?|credentials|access|codes?))(?!\p{L})/giu,
    "bank",
  ],
  // "Your card and your secret code": a PIN, although "code secret" alone may
  // be any password.
  [
    /(?<=(?:carte|card)(?!\p{L})[^.;\n]{0,60})(?<!\p{L})(?:codes? secrets?|secret codes?)(?!\p{L})|(?<!\p{L})(?:codes? secrets?|secret codes?)(?!\p{L})(?=[^.;\n]{0,40}(?<!\p{L})(?:carte|card)(?!\p{L}))/giu,
    "pin",
  ],
];
function withImplied(text: string, list: Proposal[]): Proposal[] {
  const advice = blocks(text).filter((b) => b.advice);
  const statements = understand(text);
  for (const [words, id] of implied) {
    if (list.some((p) => p.id === id && !p.cited)) continue;
    const at = [...text.matchAll(words)]
      .map((m) => ({ id, start: m.index, end: m.index + m[0].length }))
      .filter((s) => !advice.some((z) => s.start < z.end && s.end > z.start))
      .filter((s) =>
        statements.some(
          (x) => x.start < s.end && x.end > s.start && tells(text, x),
        ),
      );
    if (!at.length) continue;
    list = [
      ...list.filter((p) => p.id !== id),
      {
        id,
        group: taxonomy.find((x) => x.id === id)!.group,
        status: unknown as Status,
        check: true,
        cited: false,
        source: "unread",
        at: at.map(({ start, end }) => ({ start, end })),
        evidence: passages(text, at),
        confidence: "low",
        reason: explanations.UNKNOWN[0],
        reasonEn: explanations.UNKNOWN[1],
        ruleId: "AL4-implied-" + id,
      },
    ];
  }
  return list;
}

/** Rules that settle an item from the grammar of one plain sentence. */
const plain = /^AL3-(?:contrast-scope|neither-nor|scope-denial|denial|table)-/;

/**
 * Proposals made by the language model and compared with the rules. The model is
 * never alone in clearing an item, and an opposite reading by the rules always
 * leads to a question.
 */
export function judge(text: string, readings: Reading[]): Proposal[] {
  const second = new Map(analyze(report(text)).map((f) => [f.id, f]));
  const statements = understand(text);
  const all = (roles: Role[], ...among: Role[]) =>
    roles.length > 0 && roles.every((r) => among.includes(r));
  const claims = readings.flatMap(({ id, probabilities: p, spans }) => {
    const group = taxonomy.find((x) => x.id === id)!.group;
    const noise = p[5];
    const roles = rolesOf(statements, spans);
    let top = 0;
    for (let i = 1; i < 6; i++) if (p[i] > p[top]) top = i;
    if (top === 5) {
      if (noise >= thresholds.noise) return [];
      top = 3; // Perhaps nothing: ask rather than drop it silently.
    }
    const other = second.get(id);
    const evidence = passages(text, spans);
    // Every sentence that names it denies the exposure, and nothing more.
    const spared =
      p[2] >= thresholds.excluded &&
      !retracts.test(evidence) &&
      roles.every((r) => r === "excluded");
    // No quote, no conclusion.
    if (
      !evidence ||
      (top === 2 &&
        !spared &&
        (twice.test(evidence) || doubtful(evidence, other?.status, p[2])))
    )
      top = 3;
    // "Never share your card code" does not say that the card was spared.
    if (
      top === 2 &&
      all(roles, "advice", "question", "context") &&
      roles.includes("advice")
    )
      top = 3;
    // Every sentence says "may have been": nothing states more than that.
    if (top === 0 && all(roles, "possible")) top = 1;
    // Perhaps about something else: ask, without suggesting an answer.
    const elsewhere = top < 2 && aside(text, spans);
    if (elsewhere) top = 3;
    const abstains = top === 3 && p[3] < thresholds.exposed;
    const status = answers[top] as Status;
    const sure = p[top];
    const denied =
      other?.status === excluded && plain.test(other.ruleId) && top < 2;
    const check =
      denied ||
      elsewhere ||
      // Clearing an exposed item is the costliest error: always ask.
      status === excluded ||
      status === conflict ||
      (status === unknown ? abstains : p[0] + p[1] < thresholds.exposed);
    const [reason, reasonEn] = explanations[status];
    return [
      {
        id,
        group,
        status,
        check,
        source: denied
          ? "disagreement"
          : other?.status === status
            ? "both"
            : other && other.status !== unknown && status !== unknown
              ? "disagreement"
              : "model",
        at: spans.map(({ start, end }) => ({ start, end })),
        evidence,
        confidence: check
          ? "low"
          : sure >= 0.95 && other?.status === status
            ? "high"
            : "medium",
        reason,
        reasonEn,
        ruleId: "AL4-reader-" + id,
      } satisfies Proposal,
    ];
  });
  return withImplied(text, [
    ...claims,
    ...others(text, new Set(readings.map((r) => r.id))),
  ]);
}

/** Proposals made by the rules alone, when the reader is not installed. */
export function judgeByRules(raw: string): Proposal[] {
  const text = unwrap(raw);
  const named = spans(text);
  const statements = understand(text);
  const claims = analyze(report(text)).map((found): Proposal => {
    const unsure =
      found.status === excluded &&
      (doubtful(found.evidence) ||
        twice.test(found.evidence) ||
        (wide.test(found.ruleId) && taken.test(found.evidence)));
    const at = places(named, found.id);
    // Perhaps about something else: the question suggests no answer.
    const elsewhere = found.status !== excluded && aside(text, at);
    const f =
      unsure || elsewhere
        ? {
            ...found,
            status: unknown as Status,
            reason: explanations.UNKNOWN[0],
            reasonEn: explanations.UNKNOWN[1],
          }
        : found;
    const roles = rolesOf(statements, at);
    // Named only in advice, or where the sentence denies it: ask.
    const unsupported =
      f.status === confirmed &&
      (roles.every((r) => r === "excluded") ||
        (roles.includes("advice") &&
          roles.every((r) => r === "advice" || r === "context")));
    return {
      ...f,
      source: "rules",
      at,
      // Measured: the rules are reliable when they report an exposure, much less
      // when they clear an item or cannot tell.
      check:
        unsupported ||
        f.confidence === "low" ||
        f.status === excluded ||
        f.status === unknown,
    };
  });
  return withImplied(text, [
    ...claims,
    ...others(text, new Set(claims.map((c) => c.id))),
  ]);
}
