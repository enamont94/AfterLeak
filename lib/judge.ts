import { analyze, explanations, type Status } from "../engine.ts";
import { taxonomy } from "../taxonomy.ts";
import { clues, weigh, type Weights } from "./arbiter.ts";
import learned from "./arbiter-data.ts";
import { critical } from "./critical.ts";
import { report, aside, setAside, blocks, sort } from "./document.ts";
import { answers, type Reading } from "./reader.ts";
import type { Proposal } from "./proposal.ts";
import { unwrap } from "./spans.ts";
import {
  helpless,
  outdated,
  rolesOf,
  twice,
  understand,
  type Role,
  tells,
} from "./understand.ts";
/** Below these probabilities the reader abstains and asks. */
export const thresholds = { exposed: 0.8, excluded: 0.9, noise: 0.9 };
const [confirmed, possible, excluded, unknown, conflict] = answers;

/** Words that can carry a denial. Without one, nothing says "spared". */
const denies =
  /(?<![\p{L}])(?:ne|n['’]\p{L}+|non|ni|pas|aucun\p{L}*|jamais|sans|sauf|except[ée]\p{L}*|hormis|hors|épargn(?!es?(?![\p{L}]))\p{L}*|intact\p{L}*|indemne\p{L}*|not|no|\p{L}+n['’]t|cannot|never|none|neither|nor|without|except\p{L}*|excluding|unaffected|untouched|safe|secure|unharmed|spared|intact|outside|only|seul\p{L}*|uniquement|excluded?|exclue?s?|ko|x)(?![\p{L}])/iu;
/** "Dr. Lee", "M. Durand", "J. Smith": the sentence goes on. */
const titled = /(?<!\p{L})(?:Dr|Mr|Mrs|Ms|Me|Pr|Prof|Ste?|Jr|Art|\p{Lu})$/u;
/** The end of a sentence, or of a paragraph. "Acct. was" is neither. */
const stops = (text: string, at: number) =>
  /^(?:[.!?]\s(?!\s*\p{Ll})|\n\s*\n)/u.test(text.slice(at, at + 12)) &&
  !(text[at] === "." && titled.test(text.slice(Math.max(0, at - 6), at)));
/**
 * The sentences that name an item, quoted from the notice. After a denial the
 * following ones come too, whatever they say: they may take the denial back.
 */
export function passages(
  text: string,
  at: { start: number; end: number }[],
  after = 1,
) {
  const quoted: string[] = [];
  let done = -1;
  for (const { start, end } of [...at].sort((a, b) => a.start - b.start)) {
    if (start < done) continue;
    let from = start,
      to = end;
    while (from > 0 && start - from < 200 && !stops(text, from - 1)) from--;
    while (to < text.length && to - end < 200 && !stops(text, to)) to++;
    if (denies.test(text.slice(from, to))) {
      for (let n = 0; n < after && to < text.length; n++) {
        to += /^[.!?]*\s*/.exec(text.slice(to))![0].length;
        const from = to;
        while (to < text.length && to - from < 300 && !stops(text, to)) to++;
      }
    }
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

/**
 * "It was not encrypted", "without a password": these deny the protection, not
 * the theft. The whole verb goes, so that nothing is left to look like a denial.
 */
const bare =
  /(?<!\p{L})(?:sans (?:oublier|compter|parler d|omettre|exception|exclusion|surprise|doute)|(?:not|without) (?:to mention|forgetting|counting|only|exception)|non seulement|pas (?:seulement|uniquement|que)|ainsi que non)(?!\p{L})|(?<!\p{L})(?:(?:n['’]\p{L}+|ne \p{L}+) )?(?:sans|without|non|pas|jamais|ni|not|never|no|neither|nor|\p{L}{2,6}n['’]t)(?: (?!mais|but)\p{L}+){0,3} (?:chiffr|encrypt|hach|hash|masqu|mask|filigran|watermark|prot[ée]|protect|crypt|sécuris|secured?(?!\p{L})|redact|sal(?:és?|ées?|t|ted)(?!\p{L})|authenti|permission|autorisation|authori[sz]ation|accord|consent)\p{L}*(?:,? (?:ni|nor|et|and|or|ou) (?:même )?(?:chiffr|encrypt|hach|hash|masqu|mask|sal[ét])\p{L}*)*|(?<!\p{L})(?:sans|without)(?: \p{L}+){0,2} (?:mots? de passe|passwords?)/giu;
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
          2,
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
    /(?<!\p{L})(?:identifiants?(?! (?:fiscal|unique|publicit|d['’]appareil|de l['’]appareil))|codes? d['’]acc[èe]s|(?:donn[ée]es|informations?|renseignements|[ée]l[ée]ments|param[èe]tres|coordonn[ée]es) (?:de connexion|d['’]authentification|d['’]acc[èe]s|d['’]identification)|(?:vos|votre) acc[èe]s(?! (?:est|sera))|gestionnaires? de mots de passe|coffres?[- ]forts? (?:de mots de passe|numériques?)|(?:log-?in|sign-?in|log-?on|access|account|authentication) (?:credentials?|details|information|info|data|codes?)|credentials|logins?|password (?:managers?|vaults?))(?!\p{L})/giu,
    "password",
  ],
  [
    /(?<!\p{L})(?:(?:identifiants?|codes?|acc[èe]s) (?:bancaires?|(?:et )?de (?:votre )?banque(?: en ligne)?|itsme(?: et de banque en ligne)?)|(?:online )?bank(?:ing)? (?:log-?ins?|credentials|access|codes?))(?!\p{L})/giu,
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
    // Named elsewhere without any claim: this wording still deserves a question.
    if (
      list.some(
        (p) => p.id === id && !p.cited && (p.check || p.status !== unknown),
      )
    )
      continue;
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
        evidence: passages(text, at, 2),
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

type Weighed = Reading & {
  /** Named only among the advice, yet worded as a loss. */
  buried?: boolean;
  /** Read by the downloaded reader too. */
  model?: boolean;
};
/**
 * From shares to proposals. Nothing is cleared without a question, and an
 * opposite reading by the rules always leads to one.
 */
export function settle(
  text: string,
  weighed: Weighed[],
  second = opinions(text),
): Proposal[] {
  const statements = understand(text);
  const all = (roles: Role[], ...among: Role[]) =>
    roles.length > 0 && roles.every((r) => among.includes(r));
  const claims = weighed.flatMap(
    ({ id, probabilities: p, spans, buried, model = true }) => {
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
        (top === 2 && (helpless.test(evidence) || outdated(text, evidence))) ||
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
      const elsewhere =
        top < 2 && (aside(text, spans) || setAside(text, spans));
      if (elsewhere) top = 3;
      // A critical item named in a sentence that reports a loss is never left
      // aside in silence because an advice names it too.
      const told =
        critical.has(id) &&
        roles.some((r) =>
          ["reported", "possible", "mixed", "open", "context"].includes(r),
        );
      const abstains = top === 3 && (told || p[3] < thresholds.exposed);
      const status = answers[top] as Status;
      const sure = p[top];
      const denied =
        other?.status === excluded && plain.test(other.ruleId) && top < 2;
      const check =
        denied ||
        elsewhere ||
        buried ||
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
          source: !model
            ? "rules"
            : denied
              ? "disagreement"
              : other?.status === status
                ? "both"
                : other && other.status !== unknown && status !== unknown
                  ? "disagreement"
                  : "model",
          at: spans.map(({ start, end }) => ({ start, end })),
          // What the person reads goes further than what the engine weighs.
          evidence: passages(text, spans, 2),
          confidence: check
            ? "low"
            : sure >= 0.95 && other?.status === status
              ? "high"
              : "medium",
          reason,
          reasonEn,
          ruleId: (model ? "AL4-reader-" : "AL5-weigh-") + id,
        } satisfies Proposal,
      ];
    },
  );
  return withImplied(text, [
    ...claims,
    ...others(text, new Set(weighed.map((r) => r.id))),
  ]);
}

/** What the rules make of the report, without its advice. */
const opinions = (text: string) =>
  new Map(analyze(report(text)).map((f) => [f.id, f]));

/** How much the arbiter counts beside the downloaded reader. */
const share = 0.3;
/**
 * Proposals made by weighing the clues around each mention, with the downloaded
 * reader when it is there, then compared with the rules.
 */
export function judge(
  text: string,
  readings: Reading[] = [],
  weights: Weights = learned,
): Proposal[] {
  const second = opinions(text);
  const { reported, cited } = sort(text);
  const read = new Map(readings.map((r) => [r.id, r.probabilities]));
  const weighed = clues(text, second).flatMap(({ id, clues: list }) => {
    const at = reported.filter((s) => s.id === id);
    const buried = !at.length;
    const mine = weigh(list, weights),
      model = read.get(id);
    let p = model
      ? mine.map((x, k) => x ** share * model[k] ** (1 - share))
      : mine;
    const total = p.reduce((a, b) => a + b);
    p = p.map((x) => x / total);
    if (buried) {
      // Only in what looks like advice. Its page may still report a theft: when
      // the clues say so, the person is asked instead of being left to find it.
      if (p[0] + p[1] + p[4] < 0.5) return [];
      at.push(...cited.filter((s) => s.id === id));
    }
    // Dropping an item in silence takes more than one opinion.
    const rule = second.get(id)?.status;
    const limit =
      rule === confirmed || rule === possible || rule === conflict
        ? 1
        : critical.has(id)
          ? 0.98
          : thresholds.noise;
    if (p[5] < limit && p[5] >= thresholds.noise)
      p[5] = thresholds.noise - 0.01;
    return [{ id, probabilities: p, spans: at, buried, model: !!model }];
  });
  return settle(text, weighed, second);
}

/** Proposals made on this device without any download. */
export const judgeByRules = (raw: string) => judge(unwrap(raw));
