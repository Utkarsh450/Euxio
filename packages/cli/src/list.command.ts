import { readIndex } from './library.ts';

/** Shows every component, or those with a word in their name or description. */
export async function list(word: string | undefined, say: (line: string) => void) {
  const wanted = word?.toLowerCase() ?? '';
  const found = (await readIndex()).filter(({ name, title, description }) =>
    `${name} ${title} ${description}`.toLowerCase().includes(wanted),
  );
  const width = Math.max(0, ...found.map(({ name }) => name.length)) + 2;
  for (const { name, description } of found) say(`${name.padEnd(width)}${description}`);
  if (found.length === 0) say(`Nothing about "${word}". Run "list" to see everything.`);
}
