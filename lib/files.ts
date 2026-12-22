import { parseEml, type Mail } from "./eml.ts";
export const maxBytes = 5 * 1024 * 1024;
export const maxText = 30000;
const maxPages = 20;
export type Imported = {
  text: string;
  mail?: Mail;
  truncated: boolean;
};
export type ImportError =
  "too-large" | "type" | "empty" | "protected" | "unreadable" | "offline";
export class FileProblem extends Error {
  code: ImportError;
  constructor(code: ImportError) {
    super(code);
    this.code = code;
  }
}
/** Identify by content first. The extension only separates TXT from EML. */
export function kind(name: string, head: Uint8Array) {
  const magic = new TextDecoder("latin1").decode(head.slice(0, 1024));
  if (magic.includes("%PDF-")) return "pdf";
  // Binary formats contain NUL bytes; UTF-16 text is not supported either.
  if (head.slice(0, 4096).includes(0)) return null;
  if (/\.eml$/i.test(name)) return "eml";
  if (/\.(?:txt|text|md)$/i.test(name)) return "txt";
  return null;
}
export async function readFile(file: File): Promise<Imported> {
  if (file.size > maxBytes) throw new FileProblem("too-large");
  const data = new Uint8Array(await file.arrayBuffer());
  const type = kind(file.name, data);
  if (!type) throw new FileProblem("type");
  let text = "",
    mail: Mail | undefined;
  if (type === "txt") {
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(data);
    } catch {
      text = new TextDecoder("windows-1252").decode(data);
    }
  } else if (type === "eml") {
    try {
      mail = parseEml(data);
    } catch {
      throw new FileProblem("unreadable");
    }
    text = mail.text;
  } else text = await readPdf(data);
  text = text.replace(/\r\n?/g, "\n").trim();
  if (!text) throw new FileProblem("empty");
  return {
    text: text.slice(0, maxText),
    mail,
    truncated: text.length > maxText,
  };
}
/** pdf.js runs in a worker, loaded on demand from this same origin. */
async function readPdf(data: Uint8Array) {
  let pdf: typeof import("pdfjs-dist");
  try {
    pdf = await import("pdfjs-dist");
    pdf.GlobalWorkerOptions.workerSrc = (
      await import("pdfjs-dist/build/pdf.worker.min.mjs?url")
    ).default;
  } catch {
    throw new FileProblem("offline");
  }
  const task = pdf.getDocument({
    data,
    disableFontFace: true,
    useSystemFonts: false,
    stopAtErrors: false,
    enableXfa: false,
  });
  const timer = setTimeout(() => task.destroy(), 20000);
  try {
    const doc = await task.promise;
    let text = "";
    for (let i = 1; i <= Math.min(doc.numPages, maxPages); i++) {
      const page = await doc.getPage(i);
      const { items } = await page.getTextContent();
      for (const item of items)
        if ("str" in item) text += item.str + (item.hasEOL ? "\n" : "");
      text += "\n";
      if (text.length > maxText) break;
    }
    // Longer than the limit, so that the caller reports the cut.
    if (doc.numPages > maxPages) text = text.padEnd(maxText + 1);
    return text;
  } catch (e) {
    throw new FileProblem(
      (e as Error).name === "PasswordException" ? "protected" : "unreadable",
    );
  } finally {
    clearTimeout(timer);
    void task.destroy();
  }
}
