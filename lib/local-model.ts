import type { Answer, Ask } from "../reader.worker";
import type { Reading } from "./reader";
/** Talks to the reader, which runs in its own worker on this device. */
let worker: Worker | undefined;
let last = 0;
export type ReaderProblem = NonNullable<Answer["error"]>;
function ask(text: string | undefined, progress: (share: number) => void) {
  return new Promise<Reading[]>((done, fail) => {
    const id = ++last;
    const active = (worker ??= new Worker(
      new URL("../reader.worker.ts", import.meta.url),
      { type: "module" },
    ));
    const stop = () => {
      active.removeEventListener("message", heard);
      active.removeEventListener("error", broken);
    };
    const end = (problem: ReaderProblem) => {
      stop();
      active.terminate();
      if (worker === active) worker = undefined;
      fail(problem);
    };
    const broken = () => end("failed");
    const heard = ({ data }: MessageEvent<Answer>) => {
      if (data.id !== id) return;
      if (data.progress !== undefined) return progress(data.progress);
      if (data.error) return end(data.error);
      stop();
      done(data.readings ?? []);
    };
    active.addEventListener("message", heard);
    active.addEventListener("error", broken);
    active.postMessage({ id, text } satisfies Ask);
  });
}
export const install = (progress: (share: number) => void) =>
  ask(undefined, progress);
export const readLocally = (text: string) => ask(text, () => {});
/** Release the text and the memory held by the reader. */
export function close() {
  worker?.terminate();
  worker = undefined;
}
/** Deletes the reader from this device. Nothing else is touched. */
export async function remove() {
  close();
  try {
    for (const name of await caches.keys())
      if (name.includes("-reader-")) await caches.delete(name);
  } catch {}
  return !(await installed());
}
/** Already on this device? Then no download is needed. */
export async function installed() {
  try {
    for (const name of await caches.keys())
      if (name.includes("-reader-"))
        return (await (await caches.open(name)).keys()).length >= 4;
  } catch {}
  return false;
}
