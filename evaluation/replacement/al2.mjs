// B renderer: what the new screens say, in their order. node al2.mjs SRC MODE scenarios out
import { readFileSync, writeFileSync } from "node:fs";
const [, , src, mode, inp, out] = process.argv;
const m = (p) => import(src + "/" + p);
const { analyse } = await m("lib/analysis.ts"),
  { assess } = await m("risk.ts"),
  { taxonomy } = await m("taxonomy.ts");
const { untilAnswered } = await m("lib/proposal.ts"),
  { situationOf, situations, notSure } = await m("lib/situation.ts");
const { wording, doubt } = await m("lib/wording.ts"),
  data = (await m("lib/wording-data.ts")).default;
const { backed } = await m("remediation.ts"),
  { quotable } = await m("lib/impostor.ts");
const handoff = await m("lib/handoff.ts").catch(() => null);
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
      L = (a, b) => (en ? b : a);
    const { proposals, signals } = analyse({ text: s.notice });
    const suspect = doubt(signals, wording(s.notice, data)) === "likely";
    const kept = proposals.filter((p) => !p.cited),
      choices = {},
      asked = [];
    if (mode === "questionnaire")
      for (const [k, v] of Object.entries(s.gold_data)) choices[k] = S[v];
    else
      for (const p of kept) {
        if (p.check && mode === "answers")
          choices[p.id] = S[s.gold_data[p.id]] ?? "UNKNOWN";
        else {
          choices[p.id] = untilAnswered(p);
          if (p.check && choices[p.id] === "UNKNOWN") asked.push(p.id);
        }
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
    const { actions } = assess(en, c, [...p, ...d], context, {
      unresolved: u.length > 0,
      unknown: u,
      unanswered: asked,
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
        .join(", ");
    const group = (l, ids) => (ids.length ? l + n(ids) : "");
    const imp = () => {
      const k = suspect ? [] : quotable(en, c),
        h = suspect
          ? quotable(en, [...c, ...p, ...d])
          : quotable(en, [...p, ...d]);
      return [
        k.length
          ? L("Un escroc peut connaître : ", "A scammer may know: ") +
            k.join(", ")
          : "",
        h.length
          ? L("Peut-être aussi : ", "Perhaps also: ") + h.join(", ")
          : "",
        L(
          "Donner ces détails ne prouve pas que l’appel vient de votre banque ou d’un service officiel. Dites : « Je raccroche. Je rappelle moi-même le numéro officiel. »",
          "Quoting these details does not prove that the call comes from your bank or an official service. Say: “I am hanging up. I will call the official number myself.”",
        ),
      ]
        .filter(Boolean)
        .map((q) => "\n   " + q)
        .join("");
    };
    const show = (a, k) =>
      `${k + 1}. [${a.priority}] ${a.title}${a.id === "phishing" ? imp() : ""}\n   ${a.steps.join("\n   ")}\n   ${L("Pourquoi : ", "Why: ")}${a.reason}\n   Source: ${a.source} (${backed(a, en)})`;
    const text = [
      suspect
        ? L(
            "Ce message ressemble à une arnaque. N’utilisez ni ses liens ni ses numéros, et ne donnez rien de ce qu’il demande.",
            "This message looks like a scam. Do not use its links or phone numbers, and give nothing it asks for.",
          )
        : "",
      `${sit.name[i]}. ${sit.happened[i]} ${sit.means[i]}`,
      context.unsure ? notSure[i] : "",
      group(
        suspect
          ? L(
              "Annoncées par le message, non établi : ",
              "Claimed by the message, not established: ",
            )
          : L("Annoncées touchées : ", "Reported as affected: "),
        c,
      ),
      group(L("Peut-être touchées : ", "Perhaps affected: "), p),
      group(L("Le texte se contredit : ", "The text contradicts itself: "), d),
      group(L("On ne sait pas : ", "Not known: "), u),
      group(
        L("Épargnées, selon votre lecture : ", "Spared, as you read it: "),
        x,
      ),
      asked.length
        ? L("Sans réponse de votre part : ", "Not answered by you: ") +
          n(asked) +
          L(
            ". Relisez la phrase et répondez : le plan s’ajustera.",
            ". Read the sentence again and answer: the plan will adjust.",
          )
        : "",
      L("VOS PREMIÈRES ACTIONS", "YOUR FIRST ACTIONS"),
      ...actions.slice(0, 3).map(show),
      actions.length > 3 ? L("LA SUITE", "WHAT COMES NEXT") : "",
      ...actions.slice(3).map((a, k) => show(a, k + 3)),
    ]
      .filter(Boolean)
      .join("\n");
    return {
      id: s.id,
      text,
      questions: asked.length,
      actions: actions.map((a) => a.id),
      choices,
      suspect,
      ...(handoff
        ? {
            handoff: handoff.handoff(en, {
              country: s.country,
              confirmed: c,
              possible: p,
              conflicting: d,
              unknown: u,
              excluded: x,
              context,
              suspect,
              done: [],
            }),
          }
        : {}),
    };
  });
writeFileSync(out, rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
console.log(mode, rows.length);
