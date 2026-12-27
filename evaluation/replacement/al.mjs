// Renders what the AfterLeak screens say, for each scenario. node al.mjs SRC MODE scenarios.jsonl out.jsonl
import { readFileSync, writeFileSync } from "node:fs";
const [, , src, mode, inp, out] = process.argv;
const m = (p) => import(src + "/" + p);
const { analyse } = await m("lib/analysis.ts"),
  { assess } = await m("risk.ts"),
  { taxonomy } = await m("taxonomy.ts");
const { untilAnswered } = await m("lib/proposal.ts"),
  { situationOf, situations } = await m("lib/situation.ts");
const { wording, doubt } = await m("lib/wording.ts"),
  data = (await m("lib/wording-data.ts")).default;
const { backed } = await m("remediation.ts");
const S = {
  exposed: "CONFIRMED_EXPOSURE",
  possible: "POSSIBLE_EXPOSURE",
  not_exposed: "EXPLICITLY_EXCLUDED",
};
const rows = readFileSync(inp, "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse)
  .map((s) => {
    const en = s.lang === "en",
      i = en ? 1 : 0,
      t0 = performance.now();
    const { proposals, signals } = analyse({ text: s.notice });
    const suspect = doubt(signals, wording(s.notice, data)) === "likely";
    const kept = proposals.filter((p) => !p.cited),
      choices = {};
    let questions = 0;
    if (mode === "questionnaire")
      for (const [k, v] of Object.entries(s.gold_data)) choices[k] = S[v];
    else
      for (const p of kept) {
        if (p.check) questions++;
        choices[p.id] =
          mode === "answers" && p.check
            ? (S[s.gold_data[p.id]] ?? "UNKNOWN")
            : untilAnswered(p);
      }
    const by = (v) => Object.keys(choices).filter((k) => choices[k] === v);
    const c = by(S.exposed),
      p = by(S.possible),
      x = by(S.not_exposed),
      d = by("CONTRADICTORY_INFORMATION"),
      u = by("UNKNOWN");
    const context = {
      fraud: false,
      reuse: false,
      secured: false,
      phished: false,
      blocked: false,
      mfa: false,
      unsure: false,
      age: "",
      ...s.facts,
      country: s.country,
    };
    const plan = assess(en, c, [...p, ...d], context, {
      unresolved: u.length > 0,
      unknown: u,
      notice: true,
      suspect,
      purpose: "incident",
      watch: [],
    });
    const sit =
      situations[
        situationOf({
          purpose: "incident",
          suspect,
          confirmed: c,
          possible: p,
          conflicting: d,
          excluded: x,
          unknown: u,
          unsure: context.unsure,
        })
      ];
    const n = (ids) =>
      taxonomy
        .filter((q) => ids.includes(q.id))
        .map((q) => (en ? q.en : q.fr))
        .join(", ") || (en ? "none" : "aucune");
    const L = (a, b) => (en ? b : a);
    const text = [
      suspect
        ? L(
            "Ce message ressemble à une arnaque. N’utilisez ni ses liens ni ses numéros, et ne donnez rien de ce qu’il demande.",
            "This message looks like a scam. Do not use its links or phone numbers, and give nothing it asks for.",
          )
        : "",
      `${sit.name[i]}. ${sit.happened[i]} ${sit.means[i]}`,
      ...(typeof plan.render === "string" ? [plan.render] : []),
      L("Données déclarées exposées : ", "Data reported exposed: ") + n(c),
      L("Possibles : ", "Possible: ") + n(p),
      L("Écartées (épargnées) : ", "Excluded (spared): ") + n(x),
      L("Contradictoires : ", "Conflicting: ") + n(d),
      L("À préciser (inconnu) : ", "Unknown, to clarify: ") + n(u),
      L("ACTIONS", "ACTIONS"),
      ...plan.actions.map(
        (a, k) =>
          `${k + 1}. [${a.priority}] ${a.title}\n   ${a.steps.join("\n   ")}\n   ${L("Pourquoi : ", "Why: ")}${a.reason}\n   Source: ${a.source} (${backed(a, en)})`,
      ),
    ]
      .filter(Boolean)
      .join("\n");
    return {
      id: s.id,
      text,
      questions,
      ms: performance.now() - t0,
      actions: plan.actions.map((a) => a.id),
      choices,
      suspect,
    };
  });
writeFileSync(out, rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
console.log(
  mode,
  rows.length,
  "questions",
  rows.reduce((a, r) => a + r.questions, 0),
);
