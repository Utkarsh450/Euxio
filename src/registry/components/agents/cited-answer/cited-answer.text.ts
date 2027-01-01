export interface AnswerPart {
  text: string;
  /** Counted from 1, as they are written. Empty for words without a source. */
  cites: readonly number[];
}

/** Only the last sentence before a number is what the number stands for. */
function lastSentence(text: string): readonly [before: string, sentence: string] {
  const end = [...text.trimEnd().matchAll(/[.!?…]["”’)]*\s+/g)].at(-1);
  const start = end ? end.index + end[0].length : 0;
  // Spaces before it are not part of it, or they would light up too.
  const at = start + (text.slice(start).length - text.slice(start).trimStart().length);
  return [text.slice(0, at), text.slice(at)];
}

/** Splits an answer into paragraphs, and each of them into words with and without sources. */
export function readAnswer(text: string, sources: number): readonly (readonly AnswerPart[])[] {
  return text
    .split(/\n\s*\n/)
    .filter((paragraph) => paragraph.trim())
    .map((paragraph) => {
      const parts: AnswerPart[] = [];
      let from = 0;
      for (const match of paragraph.matchAll(/\s*((?:\[\d+\]\s?)+)/g)) {
        const cites = [...(match[1]?.matchAll(/\d+/g) ?? [])]
          .map(([number]) => Number(number))
          // A model can invent a source. A number without one is left out.
          .filter((number) => number >= 1 && number <= sources);
        const [before, sentence] = lastSentence(paragraph.slice(from, match.index));
        if (before) parts.push({ text: before, cites: [] });
        if (sentence || cites.length > 0) parts.push({ text: sentence, cites });
        from = match.index + match[0].trimEnd().length;
      }
      if (from < paragraph.length) parts.push({ text: paragraph.slice(from), cites: [] });
      return parts;
    });
}
