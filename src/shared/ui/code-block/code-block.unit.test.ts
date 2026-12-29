import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { tokenLines } from './code-block.tokens';

const kinds = (code: string) =>
  Object.fromEntries(
    tokenLines(code)
      .flat()
      .map(({ kind, text }) => [text.trim(), kind]),
  );

it('knows what each piece is', () => {
  expect(kinds("import { Dock } from './dock'; // a dock")).toMatchObject({
    import: 'keyword',
    Dock: 'plain',
    "'./dock'": 'string',
    '// a dock': 'comment',
  });
  expect(kinds('return <Dock size={40} label="Main" />;')).toMatchObject({
    return: 'keyword',
    Dock: 'tag',
    size: 'property',
    '40': 'number',
    '"Main"': 'string',
  });
  expect(kinds('const list = useRef<List>(null)')).toMatchObject({
    List: 'plain',
    null: 'keyword',
  });
  expect(kinds('run(1)')).toMatchObject({ run: 'call' });
  expect(Object.values(kinds("it isn't here, and doesn't wait"))).not.toContain('string');
});

it('colors every line of a long comment, and keeps empty lines', () => {
  expect(tokenLines('/* one\ntwo */\n\nx').map((line) => line.map(({ kind }) => kind))).toEqual([
    ['comment'],
    ['comment'],
    [],
    ['plain'],
  ]);
});

it('never changes the code of any component', () => {
  const changed: string[] = [];
  for (const name of readdirSync('public/r')) {
    const { files = [] }: { files?: { content?: string }[] } = JSON.parse(
      readFileSync(`public/r/${name}`, 'utf8'),
    );
    for (const { content = '' } of files) {
      const again = tokenLines(content)
        .map((line) => line.map(({ text }) => text).join(''))
        .join('\n');
      if (again !== content) changed.push(name);
    }
  }
  expect(changed).toEqual([]);
});
