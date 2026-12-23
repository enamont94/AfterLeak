import type { Analysis, Notice } from "./analysis";
/** Talks to the analysis, which runs in its own worker on this device. */
let worker: Worker | undefined;
let last = 0;
/** Readings under way. Stopping the worker ends them all, without an event. */
const waiting = new Set<() => void>();
function halt() {
  worker?.terminate();
  worker = undefined;
  for (const give of waiting) give();
}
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
      active.removeEventListener("error", halt);
      signal?.removeEventListener("abort", halt);
      waiting.delete(give);
    };
    // A reading nobody waits for any more must not delay the next one.
    const give = () => {
      stop();
      fail(new Error("analysis"));
    };
    const heard = ({
      data,
    }: MessageEvent<{ id: number; analysis: Analysis }>) => {
      if (data.id !== id) return;
      stop();
      done(data.analysis);
    };
    const limit = setTimeout(halt, patience);
    active.addEventListener("message", heard);
    active.addEventListener("error", halt);
    signal?.addEventListener("abort", halt);
    waiting.add(give);
    active.postMessage({ id, ...notice });
  });
}
/** Release the text and the memory held by the analysis. */
export const closeAnalysis = halt;
