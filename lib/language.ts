/**
 * The language of a quoted sentence, so that a screen reader pronounces it
 * right when the interface is in the other one. Nothing when unsure.
 */
export function languageOf(text: string): "fr" | "en" | undefined {
  const count = (words: RegExp) => (text.match(words) ?? []).length;
  const fr = count(
      /[éèêàçùœ]|\b(?:le|la|les|de|des|du|et|vos|votre|une?|pas|ont|été|sur)\b/gi,
    ),
    en = count(
      /\b(?:the|of|and|your|you|was|were|has|have|been|not|an?|our|with)\b/gi,
    );
  return fr > en ? "fr" : en > fr ? "en" : undefined;
}
