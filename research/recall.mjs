// node research/recall.mjs DATA.json PREDICTIONS.json
// Sign-in secrets only: are exposed ones shown, and with the right status?
import { readFileSync } from "node:fs";
import { judge, judgeByRules } from "../lib/judge.ts";
import { sort } from "../lib/document.ts";
/** Wilson interval, 95%. */
const interval = (k, n) => {
  const z = 1.96,
    p = k / n,
    d = 1 + (z * z) / n,
    m = p + (z * z) / (2 * n),
    w = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [m - w, m + w].map((x) => ((100 * x) / d).toFixed(1));
};
const ids = new Set(
  "otp totp recovery passkey privatekey session token refresh apikey password hash pin question".split(
    " ",
  ),
);
const [data, predictions] = process.argv
  .slice(2)
  .map((f) => JSON.parse(readFileSync(f, "utf8")));
const letter = {
  CONFIRMED_EXPOSURE: "C",
  POSSIBLE_EXPOSURE: "P",
  EXPLICITLY_EXCLUDED: "X",
  UNKNOWN: "U",
  CONTRADICTORY_INFORMATION: "D",
};
for (const [name, read] of [
  ["rules", (r) => judgeByRules(r.text)],
  [
    "reader",
    (r) => {
      const at = sort(r.text).reported;
      return judge(
        r.text,
        Object.entries(predictions[r.key]).map(([id, probabilities]) => ({
          id,
          probabilities,
          spans: at.filter((s) => s.id === id),
        })),
      );
    },
  ],
]) {
  let all = 0,
    shown = 0,
    exact = 0,
    inverted = 0;
  for (const r of data) {
    const got = Object.fromEntries(
      read(r).map((x) => [x.id, letter[x.status]]),
    );
    for (const [id, status] of Object.entries(r.gold)) {
      if (!ids.has(id) || !"CPD".includes(status)) continue;
      all++;
      if (id in got) shown++;
      if (got[id] === status) exact++;
      if (got[id] === "X") inverted++;
    }
  }
  const share = (n) =>
    `${n}/${all} ${((100 * n) / all).toFixed(1)}% [${interval(n, all).join("–")}]`;
  console.log(
    `${name}: shown ${share(shown)}; right status ${share(exact)}; proposed as excluded ${inverted}`,
  );
}
