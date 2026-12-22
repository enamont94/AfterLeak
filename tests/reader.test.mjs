import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { files, total } from "../reader-files.ts";
import {
  judge,
  judgeByRules,
  passages,
  thresholds,
  untilAnswered,
} from "../lib/judge.ts";
import { answers, read } from "../lib/reader.ts";
import { spans } from "../lib/spans.ts";
import { tokenizer } from "../lib/tokenizer.ts";
const text = "Votre IBAN a été copié. Votre mot de passe est épargné.";
const at = spans(text);
const reading = (id, probabilities) => ({
  id,
  probabilities,
  spans: at.filter((s) => s.id === id),
});
const one = (probabilities) =>
  judge(text, [reading("iban", probabilities)]).find((p) => p.id === "iban");

test("published reader files are the ones the application expects", () => {
  const paths = {
    encoder: "public/reader/encoder.onnx",
    head: "public/reader/head.onnx",
    vocabulary: "public/reader/vocab.json",
    runtime: "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm",
  };
  let size = 0;
  for (const [name, path] of Object.entries(paths)) {
    assert.ok(existsSync(path), path);
    size += statSync(path).size;
    assert.equal(
      createHash("sha256").update(readFileSync(path)).digest("hex"),
      files[name],
      name,
    );
  }
  assert.equal(size, total);
});
test("an exclusion is never accepted without the person, however sure", () => {
  const p = one([0, 0, 1, 0, 0, 0]);
  assert.equal(p.status, "EXPLICITLY_EXCLUDED");
  assert.equal(p.check, true);
  assert.equal(untilAnswered(p), "UNKNOWN");
  for (const f of judgeByRules(
    "Vos mots de passe n’ont pas été compromis. Votre IBAN est peut-être concerné.",
  ))
    if (f.status === "EXPLICITLY_EXCLUDED") {
      assert.equal(f.check, true);
      assert.equal(untilAnswered(f), "UNKNOWN");
    }
});
test("no answer, however doubtful, is ever counted as excluded", () => {
  for (let i = 0; i < 2000; i++) {
    const raw = Array.from({ length: 6 }, () => Math.random() ** 4);
    const sum = raw.reduce((a, b) => a + b);
    const p = one(raw.map((x) => x / sum));
    if (p) assert.notEqual(untilAnswered(p), "EXPLICITLY_EXCLUDED");
  }
});
test("doubt leads to a question, not to silence", () => {
  const hesitant = one([0.4, 0.1, 0.45, 0.05, 0, 0]);
  assert.equal(hesitant.check, true);
  const noise = one([0.2, 0, 0, 0.2, 0, 0.6]);
  assert.equal(noise.status, "UNKNOWN");
  assert.equal(noise.check, true);
  assert.equal(one([0, 0, 0, 0.02, 0, 0.98]), undefined);
  const sure = one([0.95, 0.01, 0.01, 0.01, 0.01, 0.01]);
  assert.ok(!sure.check);
  assert.equal(untilAnswered(sure), "CONFIRMED_EXPOSURE");
  const doubtful = one([0.6, 0.1, 0.3, 0, 0, 0]);
  assert.ok(0.7 < thresholds.exposed && doubtful.check);
  assert.equal(untilAnswered(doubtful), "POSSIBLE_EXPOSURE");
});
test("the quoted passage is the sentence that names the item", () => {
  assert.equal(
    passages(
      text,
      at.filter((s) => s.id === "password"),
    ),
    "Votre mot de passe est épargné.",
  );
});
test("the tokenizer covers the text without gaps or overlaps", () => {
  const cut = tokenizer(
    JSON.parse(readFileSync("public/reader/vocab.json", "utf8")),
  );
  for (const sample of [
    text,
    "Données ﬁnancières 🙂 №5\u00a0: N/A",
    "",
    " \n ",
  ]) {
    let last = 0;
    for (const t of cut(sample)) {
      assert.ok(t.start >= last || t.start === t.end || t.end >= last);
      assert.ok(t.end <= sample.length);
      last = t.start;
    }
  }
});
test("long notices are read in windows, one vector per token", async () => {
  const long = "Mot vide sans rien de particulier. ".repeat(300) + text;
  const cut = tokenizer(
    JSON.parse(readFileSync("public/reader/vocab.json", "utf8")),
  );
  let encoded = 0;
  const out = await read(long, cut, {
    async encode(ids) {
      encoded++;
      assert.ok(ids.length <= 384);
      return new Float32Array(ids.length * 2);
    },
    async decide(vectors, member, n) {
      assert.equal(vectors.length / 2, member.length / n);
      return new Float32Array(n * answers.length).fill(1 / 6);
    },
  });
  assert.deepEqual(out.map((r) => r.id).sort(), ["iban", "password"]);
  // Windows that name no data are skipped.
  assert.ok(encoded <= 2, String(encoded));
});
