// Runs the exported model exactly as the browser does (same code, same WASM runtime).
// node research/predict.mjs MODEL_DIR DATA.json OUT.json [first] [step]
import { readFileSync, writeFileSync } from "node:fs";
import * as ort from "onnxruntime-web/wasm";
import { read } from "../lib/reader.ts";
import { tokenizer } from "../lib/tokenizer.ts";
const [dir, data, out, first = 0, step = 1] = process.argv.slice(2);
ort.env.wasm.numThreads = 1;
const open = (name) =>
  ort.InferenceSession.create(readFileSync(dir + "/" + name));
const encoder = await open("encoder.onnx"),
  head = await open("head.onnx");
const tokenize = tokenizer(
  JSON.parse(readFileSync(dir + "/vocab.json", "utf8")),
);
const model = {
  async encode(ids) {
    const big = (f) =>
      new ort.Tensor("int64", BigInt64Array.from(ids, f), [1, ids.length]);
    const r = await encoder.run({
      input_ids: big((x) => BigInt(x)),
      attention_mask: big(() => 1n),
    });
    return r.hidden.data;
  },
  async decide(vectors, member, n) {
    const tokens = member.length / n;
    const r = await head.run({
      hidden: new ort.Tensor("float32", vectors, [
        tokens,
        vectors.length / tokens,
      ]),
      member: new ort.Tensor("float32", member, [n, tokens]),
    });
    return r.answer.data;
  },
};
const rows = JSON.parse(readFileSync(data, "utf8")).filter(
  (_, i) => i % step == first,
);
const result = {},
  times = [];
for (const r of rows) {
  const t = performance.now();
  result[r.key] = Object.fromEntries(
    (await read(r.text, tokenize, model)).map((x) => [x.id, x.probabilities]),
  );
  times.push(performance.now() - t);
}
times.sort((a, b) => a - b);
writeFileSync(out, JSON.stringify(result));
console.log(
  rows.length,
  "notices, median",
  Math.round(times[times.length >> 1]),
  "ms, slowest",
  Math.round(times.at(-1)),
  "ms, memory",
  Math.round(process.memoryUsage().rss / 1e6),
  "MB",
);
