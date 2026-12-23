import type { Analysis, Notice } from "./analysis";
/** Talks to the analysis, which runs in its own worker on this device. */
let worker: Worker | undefined;
let last = 0;
/** Far beyond any real letter: a text built to exhaust the analysis. */
const patience = 15_000;
export function analyseAway(notice: Notice, signal?: AbortSignal) {
  return new Promise<Analysis>((done, fail) => {
    const id = ++last;
    const active = (worker ??= new Worker(
      new URL("../analysis.worker.ts", import.meta.url),
      { type: "module" },
    ));
    const stop = () => {
      clearTimeout(limit);
      active.removeEventListener("message", heard);
      active.removeEventListener("error", broken);
      signal?.removeEventListener("abort", broken);
    };
    // A reading nobody waits for any more must not delay the next one.
    const broken = () => {
      stop();
      active.terminate();
      if (worker === active) worker = undefined;
      fail(new Error("analysis"));
    };
    const heard = ({
      data,
    }: MessageEvent<{ id: number; analysis: Analysis }>) => {
      if (data.id !== id) return;
      stop();
      done(data.analysis);
    };
    const limit = setTimeout(broken, patience);
    active.addEventListener("message", heard);
    active.addEventListener("error", broken);
    signal?.addEventListener("abort", broken);
    active.postMessage({ id, ...notice });
  });
}
/** Release the text and the memory held by the analysis. */
export function closeAnalysis() {
  worker?.terminate();
  worker = undefined;
}
