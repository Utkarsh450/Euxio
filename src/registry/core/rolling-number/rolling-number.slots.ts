export interface Slot {
  key: string;
  character: string;
  /** The digit as a number, or null for signs like "$" and ":". */
  digit: number | null;
}

const isDigit = (character = '') => character >= '0' && character <= '9';

/** Names each character by its place, so tens stay tens when 98.4K becomes 165K. */
export function slotsOf(text: string): readonly Slot[] {
  const characters = Array.from(text);
  let point = characters.findLastIndex(
    (character, index) =>
      (character === '.' || character === ':') && isDigit(characters[index + 1]),
  );
  if (point < 0) point = characters.findLastIndex((character) => isDigit(character)) + 1;
  const whole = characters.slice(0, point).filter((character) => isDigit(character)).length;
  let seen = 0;
  return characters.map((character, index) => {
    if (isDigit(character)) {
      seen += 1;
      return { key: `digit${whole - seen}`, character, digit: Number(character) };
    }
    const place =
      seen === 0
        ? `start${index}`
        : index === point && isDigit(characters[index + 1])
          ? 'point'
          : index < point
            ? `whole${point - index}`
            : `end${characters.length - index}`;
    return { key: `${character}-${place}`, character, digit: null };
  });
}

/** How far to roll, taking the short way round: 9 to 0 is one step up. */
export function rollBy(from: number, to: number): number {
  const up = (((to - from) % 10) + 10) % 10;
  return up > 5 ? up - 10 : up;
}
