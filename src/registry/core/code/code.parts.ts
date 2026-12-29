export interface CodePart {
  text: string;
  kind: 'plain' | 'key' | 'string' | 'number';
}

/** Longer code stays in one color, so it appears without a delay. */
const LONGEST = 20_000;

/** Finds names, quoted text and numbers, so code is quicker to read. It works for any language. */
export function codeParts(code: string): CodePart[] {
  if (code.length > LONGEST) return [{ text: code, kind: 'plain' }];
  // An apostrophe inside a word, as in "don't", opens no quote.
  const pieces = code.split(
    /("(?:[^"\\\n]|\\.)*"|(?<!\w)'[^'\n]*'|(?<![\w.-])-?\d+(?:[.,]\d+)*(?![\w-]))/,
  );
  return pieces.flatMap<CodePart>((text, at) => {
    if (!text) return [];
    if (at % 2 === 0) return [{ text, kind: 'plain' }];
    if (/^-?\d/.test(text)) return [{ text, kind: 'number' }];
    return [{ text, kind: /^\s*:/.test(pieces[at + 1] ?? '') ? 'key' : 'string' }];
  });
}
