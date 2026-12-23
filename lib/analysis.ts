import type { Mail } from "./eml.ts";
import { inspect, type Signal } from "./authenticity.ts";
import { judge, judgeByRules, type Proposal } from "./judge.ts";
import type { Reading } from "./reader.ts";
import { unwrap } from "./spans.ts";
import { unread } from "./unread.ts";
/** Everything read in a notice, apart from the optional downloaded reader. */
export type Analysis = {
  proposals: Proposal[];
  signals: Signal[];
  /** Words of the notice that may name data nobody recognized. */
  unread: string[];
};
export type Notice = { text: string; mail?: Mail; readings?: Reading[] };
export function analyse({ text, mail, readings }: Notice): Analysis {
  const whole = unwrap(text);
  return {
    proposals: readings ? judge(whole, readings) : judgeByRules(text),
    signals: inspect(text, mail),
    unread: unread(whole)
      .map((u) => u.words)
      .slice(0, 6),
  };
}
