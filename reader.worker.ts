import * as ort from "onnxruntime-web/wasm";
import runtime from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { read, type Model } from "./lib/reader";
import { tokenizer } from "./lib/tokenizer";
import { files, total } from "./reader-files";
export type Ask = { id: number; text?: string };
export type Answer = {
  id: number;
  progress?: number;
  readings?: Awaited<ReturnType<typeof read>>;
  ready?: true;
  error?: "network" | "damaged" | "failed";
};
class Problem extends Error {
  constructor(readonly code: NonNullable<Answer["error"]>) {
    super(code);
  }
}
const say = (a: Answer) => postMessage(a);
async function download(
  url: string,
  expected: string,
  got: (bytes: number) => void,
) {
  const response = await fetch(url, { credentials: "omit" }).catch(() => null);
  if (!response?.ok || !response.body) throw new Problem("network");
  const parts: Uint8Array[] = [];
  const stream = response.body.getReader();
  try {
    for (;;) {
      const { done, value } = await stream.read();
      if (done) break;
      parts.push(value);
      got(value.length);
    }
  } catch {
    throw new Problem("network");
  }
  const bytes = new Uint8Array(
    await new Blob(parts as BlobPart[]).arrayBuffer(),
  );
  const digest = [
    ...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
  ]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  if (digest !== expected) {
    // Otherwise the offline copy would serve the same bad file for ever.
    for (const name of await caches.keys().catch(() => []))
      if (name.includes("-reader-")) await caches.delete(name);
    throw new Problem("damaged");
  }
  return bytes;
}
async function open(id: number) {
  let received = 0;
  const get = (url: string, sum: string) =>
    download(url, sum, (n) => {
      received += n;
      say({ id, progress: Math.min(1, received / total) });
    });
  const base = new URL(/* @vite-ignore */ "../reader/", import.meta.url).href;
  const [wasm, encoder, head, vocabulary] = await Promise.all([
    get(new URL(runtime, import.meta.url).href, files.runtime),
    get(base + "encoder.onnx", files.encoder),
    get(base + "head.onnx", files.head),
    get(base + "vocab.json", files.vocabulary),
  ]);
  ort.env.wasm.wasmBinary = wasm;
  // More threads would need cross-origin isolation.
  ort.env.wasm.numThreads = 1;
  const [first, second] = [
    await ort.InferenceSession.create(encoder),
    await ort.InferenceSession.create(head),
  ];
  const model: Model = {
    async encode(ids) {
      const tensor = (f: (x: number) => bigint) =>
        new ort.Tensor("int64", BigInt64Array.from(ids, f), [1, ids.length]);
      const { hidden } = await first.run({
        input_ids: tensor((x) => BigInt(x)),
        attention_mask: tensor(() => 1n),
      });
      return hidden.data as Float32Array;
    },
    async decide(vectors, member, categories) {
      const tokens = member.length / categories;
      const { answer } = await second.run({
        hidden: new ort.Tensor("float32", vectors, [
          tokens,
          vectors.length / tokens,
        ]),
        member: new ort.Tensor("float32", member, [categories, tokens]),
      });
      return answer.data as Float32Array;
    },
  };
  return {
    model,
    tokenize: tokenizer(JSON.parse(new TextDecoder().decode(vocabulary))),
  };
}
let opened: ReturnType<typeof open> | undefined;
onmessage = async ({ data }: MessageEvent<Ask>) => {
  const { id, text } = data;
  try {
    const { model, tokenize } = await (opened ??= open(id));
    if (text === undefined) say({ id, ready: true });
    else
      say({
        id,
        readings: await read(text, tokenize, model, (n, of) =>
          say({ id, progress: n / of }),
        ),
      });
  } catch (e) {
    opened = undefined;
    say({ id, error: e instanceof Problem ? e.code : "failed" });
  }
};
