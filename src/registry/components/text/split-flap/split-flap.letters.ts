const DRUM = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.,-+/&!?'";
/** The most flips for one letter. A real board goes through all of them, which is long to wait for. */
const LONGEST = 9;

/** The letters of a line, filled up with blanks. What is not on the drum becomes a blank. */
export const lettersOf = (line: string, columns: number): string[] =>
  Array.from({ length: columns }, (_, i) => {
    const letter = (line[i] ?? ' ').toUpperCase();
    return DRUM.includes(letter) ? letter : ' ';
  });

/** The next letter on the way from one to another. The drum only turns forward. */
export function nextLetter(now: string, goal: string): string {
  if (now === goal) return goal;
  const [from, to] = [DRUM.indexOf(now), DRUM.indexOf(goal)];
  const left = (to - from + DRUM.length) % DRUM.length;
  const skip = left > LONGEST ? left - LONGEST : 1;
  return DRUM[(from + skip) % DRUM.length] ?? goal;
}
