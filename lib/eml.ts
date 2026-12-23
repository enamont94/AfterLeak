/** Minimal, inert e-mail reader. No HTML is ever attached to the page and no
 * remote content is loaded. Attachments are ignored. */
export type Mail = {
  from: string;
  fromName: string;
  replyTo: string;
  subject: string;
  date: string;
  text: string;
  /** Link targets found in the HTML part, with their visible text. */
  links: { href: string; label: string }[];
  attachments: string[];
  /** Text of the HTML part when it differs from the plain part. */
  hidden: string;
  /** Sender checks that failed, as recorded by the receiving server. */
  failed: string[];
};
type Part = { headers: Map<string, string>; body: string };
const maxDepth = 6;

function split(raw: string): Part {
  const at = raw.search(/\r?\n\r?\n/);
  const head = at < 0 ? raw : raw.slice(0, at);
  const headers = new Map<string, string>();
  for (const line of head.replace(/\r?\n[ \t]+/g, " ").split(/\r?\n/)) {
    const i = line.indexOf(":");
    // Keep the first occurrence: later duplicates are a known spoofing trick.
    if (i > 0) {
      const key = line.slice(0, i).trim().toLowerCase();
      if (!headers.has(key)) headers.set(key, line.slice(i + 1).trim());
    }
  }
  return {
    headers,
    body: at < 0 ? "" : raw.slice(at).replace(/^\r?\n\r?\n/, ""),
  };
}
const bytes = (binary: string) =>
  Uint8Array.from(binary, (c) => c.charCodeAt(0) & 255);
function decodeBytes(data: Uint8Array, charset: string) {
  try {
    return new TextDecoder(charset || "utf-8").decode(data);
  } catch {
    return new TextDecoder("utf-8").decode(data);
  }
}
const quoted = (s: string) =>
  s
    .replace(/=\r?\n/g, "")
    .replace(/=([0-9a-f]{2})/gi, (_, h) =>
      String.fromCharCode(parseInt(h, 16)),
    );
function base64(s: string) {
  try {
    return atob(s.replace(/[^A-Za-z0-9+/=]/g, ""));
  } catch {
    return "";
  }
}
/** RFC 2047 encoded words in headers. */
function words(s = "") {
  // No real header is this long; decoding millions of words freezes the page.
  return s
    .slice(0, 2000)
    .replace(/(\?=)\s+(=\?)/g, "$1$2")
    .replace(/=\?([^?]+)\?([bq])\?([^?]*)\?=/gi, (_, charset, kind, data) =>
      decodeBytes(
        bytes(
          kind.toLowerCase() === "b"
            ? base64(data)
            : quoted(data.replace(/_/g, " ")),
        ),
        charset,
      ),
    );
}
const parameter = (value: string, name: string) =>
  new RegExp(name + '\\*?=(?:"([^"]*)"|([^;\\s]*))', "i")
    .exec(value)
    ?.slice(1)
    .find(Boolean) ?? "";

const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  eacute: "é",
  egrave: "è",
  agrave: "à",
  ecirc: "ê",
  ccedil: "ç",
  ocirc: "ô",
  rsquo: "’",
  laquo: "«",
  raquo: "»",
  euro: "€",
};
const unescape = (s: string) =>
  s.replace(/&(#x?[0-9a-f]{1,8}|[a-z]{2,8});/gi, (all, name: string) => {
    if (name[0] !== "#") return entities[name.toLowerCase()] ?? all;
    const code = /^#x/i.test(name)
      ? parseInt(name.slice(2), 16)
      : parseInt(name.slice(1), 10);
    return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : "";
  });
/** Beyond it, a message is padded on purpose and reported as such. */
export const maxLinks = 2000;
/** Text only, in one linear pass: a crafted message must not freeze the page.
 * The output is rendered by React as text, never as markup. */
export function htmlToText(html: string) {
  const links: Mail["links"] = [];
  const known = new Set<string>();
  // Folding case must not change the length: "İ".toLowerCase() has two units.
  const lower = html.replace(/[A-Z]/g, (c) => c.toLowerCase());
  let out = "",
    at = 0,
    link: { href: string; from: number } | undefined;
  while (at < html.length) {
    const open = html.indexOf("<", at);
    if (open < 0) {
      out += html.slice(at);
      break;
    }
    out += html.slice(at, open);
    if (lower.startsWith("<!--", open)) {
      const end = html.indexOf("-->", open + 4);
      if (end < 0) break;
      at = end + 3;
      continue;
    }
    const close = html.indexOf(">", open);
    if (close < 0) break;
    at = close + 1;
    const [, slash, name] =
      /^<(\/?)([a-z][a-z0-9]{0,15})/.exec(lower.slice(open, open + 20)) ?? [];
    if (!name) {
      out += " ";
      continue;
    }
    if (!slash && /^(?:script|style|head|title)$/.test(name)) {
      const end = lower.indexOf("</" + name, at);
      if (end < 0) break;
      at = lower.indexOf(">", end) + 1 || html.length;
      continue;
    }
    if (name === "a") {
      if (link && links.length < maxLinks) {
        const label = unescape(out.slice(link.from, link.from + 600))
          .trim()
          .slice(0, 300);
        // Repeating harmless links must not push a bad one past the limit.
        const key = link.href.split(/[?#]/)[0] + "\n" + label;
        if (!known.has(key)) links.push({ href: link.href, label });
        known.add(key);
      }
      link = undefined;
      const href = slash
        ? undefined
        : /\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i
            .exec(html.slice(open, Math.min(close, open + 4000)))
            ?.slice(1)
            .find(Boolean);
      if (href) link = { href: unescape(href).trim(), from: out.length };
    } else if (name === "li" && !slash) out += "\n- ";
    else if (
      name === "br" ||
      (slash && /^(?:p|div|tr|h[1-6]|ul|ol|table)$/.test(name))
    )
      out += "\n";
    else out += " ";
  }
  const text = unescape(out)
    .split("\n")
    .map((line) => line.replace(/[ \t\r\u00a0]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { text, links };
}

export function parseEml(data: ArrayBuffer | Uint8Array): Mail {
  // latin1 keeps one character per byte until each part declares its charset.
  const raw = new TextDecoder("latin1").decode(data);
  const root = split(raw);
  if (!root.headers.has("from") && !root.headers.has("subject"))
    throw new Error("not-eml");
  let plain = "",
    html = "";
  const attachments: string[] = [];
  const walk = (part: Part, depth: number) => {
    const type = part.headers.get("content-type") ?? "text/plain";
    const disposition = part.headers.get("content-disposition") ?? "";
    const boundary = parameter(type, "boundary");
    if (/^multipart\//i.test(type) && boundary && depth < maxDepth) {
      for (const piece of part.body
        .split("--" + boundary)
        .slice(1, 60)
        .filter((x) => !x.startsWith("--")))
        walk(split(piece.replace(/^[ \t]*\r?\n/, "")), depth + 1);
      return;
    }
    if (
      /^attachment/i.test(disposition) ||
      !/^text\/(plain|html)/i.test(type)
    ) {
      const name = words(
        parameter(disposition, "filename") || parameter(type, "name"),
      );
      if (name) attachments.push(name.slice(0, 120));
      return;
    }
    const encoding = (
      part.headers.get("content-transfer-encoding") ?? ""
    ).toLowerCase();
    const body =
      encoding === "base64"
        ? base64(part.body)
        : encoding === "quoted-printable"
          ? quoted(part.body)
          : part.body;
    const text = decodeBytes(bytes(body), parameter(type, "charset"));
    if (/^text\/html/i.test(type)) html += text;
    else plain += text;
  };
  walk(root, 0);
  const rich = htmlToText(html);
  const header = (name: string) => {
    const value = root.headers.get(name) ?? "";
    // Some clients write raw UTF-8 in headers.
    return words(
      /[\x80-\xff]/.test(value) ? decodeBytes(bytes(value), "utf-8") : value,
    );
  };
  const from = header("from");
  const address = (s: string) =>
    (/<([^<>]*)>\s*$/.exec(s)?.[1] ?? s).trim().toLowerCase();
  const squash = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  const checks = (
    root.headers.get("authentication-results") ?? ""
  ).toLowerCase();
  return {
    failed: ["spf", "dkim", "dmarc"].filter((x) =>
      new RegExp("\\b" + x + "=(?:fail|softfail|permerror)\\b").test(checks),
    ),
    hidden:
      plain.trim() && rich.text && !squash(plain).includes(squash(rich.text))
        ? rich.text
        : "",
    from: address(from),
    fromName: from
      .replace(/<[^<>]*>\s*$/, "")
      .replace(/^"|"$/g, "")
      .trim(),
    replyTo: address(header("reply-to")),
    subject: header("subject"),
    date: header("date"),
    text: (plain.trim() || rich.text).replace(/\r\n/g, "\n"),
    links: rich.links,
    attachments,
  };
}
