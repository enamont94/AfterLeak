// node research/agreement.mjs CORPUS.psv SECOND-LABELS.txt
// Agreement of two annotators, category and status, over the pairs that at
// least one of them labelled. Kappa corrects for what chance would give.
import { readFileSync } from "node:fs";
const lines = (f) => readFileSync(f, "utf8").trimEnd().split("\n");
const read = (s) =>
  new Map(
    s === "-"
      ? []
      : s.split(" ").map((x) => [x.split(":")[0], x.split(":")[1]]),
  );
const [first, second] = process.argv.slice(2);
const a = lines(first).map((l) => read(l.split("|")[1]));
const b = lines(second).map(read);
const pairs = a.flatMap((x, i) =>
  [...new Set([...x.keys(), ...b[i].keys()])].map((id) => [
    x.get(id) ?? "-",
    b[i].get(id) ?? "-",
  ]),
);
const same = pairs.filter(([x, y]) => x === y).length / pairs.length;
const share = (k, side) =>
  pairs.filter((p) => p[side] === k).length / pairs.length;
const chance = [..."CPXUD-"].reduce((s, k) => s + share(k, 0) * share(k, 1), 0);
const claims = pairs.filter((p) => p.some((x) => "CPXD".includes(x)));
const agree = claims.filter(([x, y]) => x === y).length / claims.length;
const round = (x) => Math.round(x * 1000) / 1000;
console.log({
  notices: a.length,
  pairs: pairs.length,
  agreement: round(same),
  kappa: round((same - chance) / (1 - chance)),
  claims: claims.length,
  agreementOnClaims: round(agree),
});
