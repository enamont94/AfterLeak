import type { Mail } from "./eml.ts";
import { inspect, type Signal } from "./authenticity.ts";
import { judge, judgeByRules } from "./judge.ts";
import type { Proposal } from "./proposal.ts";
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
/** Every way to end a line, so that a stray one cannot hide a sentence or make
 * the reading crawl. The length is unchanged: positions still hold. */
const lines = (text: string) =>
  text.replace(/\r(?!\n)|[\u2028\u2029\u0085]/g, "\n").replace(/\r\n/g, " \n");
export function analyse(notice: Notice): Analysis {
  const { mail, readings } = notice;
  const text = lines(notice.text);
  const whole = unwrap(text);
  return {
    proposals: readings ? judge(whole, readings) : judgeByRules(text),
    signals: inspect(text, mail),
    unread: unread(whole)
      .map((u) => u.words)
      .slice(0, 6),
  };
}
