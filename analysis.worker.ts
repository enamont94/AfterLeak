import { analyse, type Notice } from "./lib/analysis";
/** Reads notices away from the page, which stays usable whatever the text. */
onmessage = ({ data }: MessageEvent<Notice & { id: number }>) =>
  postMessage({ id: data.id, analysis: analyse(data) });
