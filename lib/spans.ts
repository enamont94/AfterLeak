import { mentions, taxonomy } from "../taxonomy.ts";
/** Where each kind of data is named, with positions in the text given. */
export type Span = { id: string; start: number; end: number };
// Nouns worth recovering from a single typing or OCR error.
const vocabulary =
  "password passwords telephone telephones adresse adresses address addresses bancaire bancaires passeport passport securite security identifiant identifiants naissance medicale medicales medical username birth prenom".split(
    " ",
  );
// Real words one letter away from the vocabulary must survive.
const genuine =
  "medicare adresser adressee adressees adressez adressent adressait addressed addressee bancaires".split(
    " ",
  );
const repaired = new Map<string, string>(
  [...vocabulary, ...genuine].map((w) => [w, w]),
);
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  let j = 0;
  while (
    j < Math.min(a.length, b.length) - i &&
    a[a.length - 1 - j] === b[b.length - 1 - j]
  )
    j++;
  const left = a.length - i - j,
    right = b.length - i - j;
  return (
    Math.max(left, right) <= 1 ||
    (left === 2 && right === 2 && a[i] === b[i + 1] && a[i + 1] === b[i])
  );
}
function repair(word: string) {
  // Scanned text: "l'lBAN", "telephone" with a zero, "first narne".
  if (/^(?=.*[a-z]{2})[a-z01]*[01][a-z01]*$/.test(word))
    word = word.replace(/0/g, "o").replace(/1/g, "l");
  if (word === "lban") return "iban";
  if (word === "narne") return "name";
  let fixed = repaired.get(word);
  if (fixed === undefined) {
    fixed = vocabulary.find((v) => near(word, v)) ?? word;
    if (repaired.size < 5000) repaired.set(word, fixed);
  }
  return fixed;
}
// Text extracted from PDFs and e-mails is often hard wrapped. Rejoin a line only
// when the next one clearly continues it, so that real lists stay separate.
export function unwrap(text: string) {
  // Dotted leaders: "SSN.......NO" several times on one line.
  text = text.replace(
    /([\p{L})])\s*\.{3,}\s*(yes|no|oui|non)\b[ \t]*/giu,
    "$1: $2\n",
  );
  text = text
    .replace(/(?<!\p{L})(soc)\. ?(sec)\./giu, "$1 $2")
    .replace(
      /(?<!\p{L})n(?:o|um|r)s?\. ?(?=(?:de |d['’])(?:votre |vos |la |l['’])?(?:compte|cpte|carte|client|s[ée]cu|t[ée]l|passeport|permis))/giu,
      "n° ",
    );
  // "Your passport no. was stolen": a number, not the word "no", nor a full
  // stop. Only the sign changes, so that the sentence stays readable.
  text = text.replace(
    /(?<=(?:security|sec\.?|passport|card|account|acct|sort|licen[cs]e|insurance|policy|phone|telephone|mobile|tax|id|identity|identification|member(?:ship)?|reference|customer|patient|employee|staff|driver['’]?s|ssn|iban|visa|health|social|bank|serial|plate|registration)[ \t]{1,3})nos?(?:\.(?=\s|[,;:)]|$)|(?=[ \t]+(?:was|were|has|have|had|is|are|and|or|may|might|on|in)\b))/gimu,
    "n°",
  );
  // Delimited tables keep one record per line.
  if ((text.match(/^[^\n;\t]{2,40}[;\t][^\n;\t]{1,30}$/gm) ?? []).length > 2)
    return text;
  return text
    .replace(/\u00ad/g, "")
    .replace(
      /(?<!\p{L})(\p{L}{1,40})-[ \t]*\r?\n[ \t]*(?=\p{Ll})/gu,
      (_, left: string) =>
        /^(?:e|peut|vous|nous|celui|celle|ceux|celles|mot|porte|sous|non)$/iu.test(
          left,
        )
          ? left + "-"
          : left,
    )
    .replace(
      /([\p{L}\p{N},’'()])[ \t]*\r?\n[ \t]*(?=\p{Ll}[\p{L}’']*(?:[ \t]|[.:,;]|\r?\n))/gu,
      "$1 ",
    );
}

/** What a number belongs to, in English. */
const numbered =
  /(?<!\p{L})(?:security|sec\.?|passport|card|account|acct|sort|licen[cs]e|insurance|policy|phone|telephone|mobile|tax|id|identity|identification|member(?:ship)?|reference|customer|patient|employee|staff|driver['’]?s|ssn|iban|visa|health|social|bank|serial|plate|registration)[ \t]{1,3}$/iu;
/** "n° de compte", "SIN", "NI number": abbreviations lost without their form. */
function shorthand(raw: string, at: number, word: string) {
  const rest = raw.slice(at + word.length, at + word.length + 24);
  // English before the sign: "passport n°", but "n° de passeport".
  if (/^n$/i.test(word) && /^°/.test(rest) && numbered.test(raw.slice(0, at)))
    return "number";
  if (/^soc$/i.test(word) && /^\.?\s?sec(?!\p{L}{2})/iu.test(rest))
    return "social";
  if (/^sec$/i.test(word) && /soc\.?\s?$/i.test(raw.slice(at - 6, at)))
    return "security";
  if (/^cptes?$/i.test(word)) return "compte";
  if (/^SS$/.test(word) && /^\s?#/.test(rest)) return "ssn";
  if (/^n[oº]?$/i.test(word) && /^\s?[°º]/.test(rest)) return "numero";
  if (/^nº$/i.test(word)) return "numero";
  if (/^(?:n|no|num|nr)$/i.test(word))
    return /^\.?\s(?:de |d['’])(?:votre |vos |la |l['’])?(?:compte|cpte|carte|client|s[ée]cu|t[ée]l|passeport|permis)/i.test(
      rest,
    )
      ? "numero"
      : word;
  if (/^SINs?$/.test(word)) return "ssn";
  if (word === "NI" && /^\s(?:number|no)/i.test(rest)) return "ssn";
  return word;
}
/** Words in plain a-z form, joined by single spaces, with their source offsets. */
function flatten(raw: string) {
  let text = "";
  const starts: number[] = [],
    ends: number[] = [];
  let last = 0;
  for (const hit of raw.matchAll(/[\p{L}\p{N}\p{M}]+/gu)) {
    const words = shorthand(raw, hit.index, hit[0])
      .normalize("NFKD")
      .toLowerCase()
      .replace(/\p{M}/gu, "")
      .replace(/œ/g, "oe")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    if (!words) continue;
    if (text) {
      // "adresse, e-mail" names two things, "adresse e-mail" only one.
      const gap = raw.slice(last, hit.index);
      const single = /(?:^|[ ,])\w$/.test(text) && words.length === 1;
      text +=
        /[,;:()|•\t]|\n\s*(?:\n|[-*+>])/.test(gap) ||
        (/[.!?/]/.test(gap) && !single)
          ? ","
          : " ";
      starts.push(hit.index);
      ends.push(hit.index);
    }
    last = hit.index + hit[0].length;
    const word = repair(words);
    text += word;
    for (let i = 0; i < word.length; i++) {
      starts.push(hit.index);
      ends.push(hit.index + hit[0].length);
    }
  }
  return { text, starts, ends };
}
export function spans(raw: string): Span[] {
  const { text, starts, ends } = flatten(raw);
  const found = mentions(text).map(({ index, start, end }) => ({
    id: taxonomy[index].id,
    start: starts[start],
    end: ends[end - 1],
  }));
  // "Contact information" names no item but usually covers these three.
  for (const m of text.matchAll(
    /\bcontact (?:information|details|data)\b|\bcoordonnees (?:personnelles|de contact)\b/g,
  ))
    for (const id of ["address", "phone", "email"])
      found.push({
        id,
        start: starts[m.index],
        end: ends[m.index + m[0].length - 1],
      });
  // One phrase, two items: "date et lieu de naissance".
  for (const m of text.matchAll(
    /\bdate et (?:de |votre |le |de votre )?lieu de naissance\b|\bdate and place of birth\b/g,
  ))
    for (const id of ["birthdate", "birthplace"])
      if (!found.some((s) => s.id === id && s.start === starts[m.index]))
        found.push({
          id,
          start: starts[m.index],
          end: ends[m.index + m[0].length - 1],
        });
  // School or hospital? Both, so that a medical result is never missed.
  for (const m of text.matchAll(
    /\b(?:resultats? (?:de |d |a (?:vos |l )?|aux )?(?:vos )?examens?|(?:exam|test) results)\b(?! (?:scolaires?|universitaires?|du (?:bac|brevet)|for (?:the |your )?(?:class|course|semester)))/g,
  ))
    for (const id of ["health", "grades"])
      if (!found.some((s) => s.id === id && s.start === starts[m.index]))
        found.push({
          id,
          start: starts[m.index],
          end: ends[m.index + m[0].length - 1],
        });
  // "Steps taken to address the incident" is not about an address.
  return found.filter(
    (s) =>
      s.id !== "address" ||
      !/^address(?:ing)? (?:the|this|it|these|any|your (?:concerns|questions))\b/i.test(
        raw.slice(s.start, s.end + 20),
      ),
  );
}
