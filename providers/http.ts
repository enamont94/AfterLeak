import type { Result } from "./types.ts";
type Options = {
  headers?: Record<string, string>;
  timeout?: number;
  maxLength?: number;
};
/** GET as text, without cookies, referrer or redirect to another origin. */
export async function get(
  url: string,
  { headers, timeout = 10000, maxLength = 8_000_000 }: Options = {},
): Promise<Result<string>> {
  if (typeof navigator !== "undefined" && navigator.onLine === false)
    return { ok: false, reason: "offline" };
  const control = new AbortController();
  const timer = setTimeout(() => control.abort(), timeout);
  try {
    const response = await fetch(url, {
      headers,
      signal: control.signal,
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      cache: "no-store",
    });
    if (response.status === 429) return { ok: false, reason: "rate-limited" };
    if (!response.ok) return { ok: false, reason: "unavailable" };
    const text = await response.text();
    return text.length > maxLength
      ? { ok: false, reason: "invalid" }
      : { ok: true, data: text };
  } catch {
    return {
      ok: false,
      reason: control.signal.aborted ? "timeout" : "unavailable",
    };
  } finally {
    clearTimeout(timer);
  }
}
/** Local limiter: protects the public service from repeated clicks. */
export function limiter(minimum: number, now = () => Date.now()) {
  let last = -Infinity;
  return () => {
    if (now() - last < minimum) return false;
    last = now();
    return true;
  };
}
