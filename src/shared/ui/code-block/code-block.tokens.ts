const keywords =
  'import|export|from|as|const|let|var|function|return|if|else|for|while|of|in|new|typeof|instanceof|extends|implements|interface|type|class|default|async|await|try|catch|finally|throw|switch|case|break|continue|void|null|undefined|true|false|this|keyof|readonly|satisfies|enum|static|private';

/** In this order: what comes first wins. */
const rules = {
  comment: String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`,
  // An apostrophe inside a word is not the start of a string.
  string: String.raw`\x60(?:\\[\s\S]|[^\x60\\])*\x60|(?<![A-Za-z])'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"`,
  // An attribute in markup, or a name in an object or a type.
  property: String.raw`(?<=\s)[A-Za-z_$][\w$-]*(?==["{])|[A-Za-z_$][\w$]*(?=\??:\s)`,
  keyword: String.raw`\b(?:${keywords})\b`,
  // "<Dock" is markup, "useRef<Dock" and "a < b" are not.
  tag: String.raw`(?<=(?:^|[\s(>{}?:&])<\/?)[A-Za-z][\w.]*`,
  call: String.raw`[A-Za-z_$][\w$]*(?=\()`,
  word: String.raw`[A-Za-z_$][\w$]*`,
  number: String.raw`\d[\w.]*`,
  mark: String.raw`[{}()[\]<>;,.:?=&|!+*/%-]+`,
} as const;

const grammar = new RegExp(
  Object.entries(rules)
    .map(([name, rule]) => `(?<${name}>${rule})`)
    .join('|'),
  'gm',
);

export type TokenKind = Exclude<keyof typeof rules, 'word'> | 'plain';
export interface Token {
  kind: TokenKind;
  text: string;
}

const isKind = (name: string): name is TokenKind => name in rules && name !== 'word';

function kindOf(groups: Record<string, string | undefined> | undefined): TokenKind {
  const found = Object.entries(groups ?? {}).find(([, text]) => text !== undefined);
  return found && isKind(found[0]) ? found[0] : 'plain';
}

/** Splits TypeScript into colored pieces, line by line. All pieces together are the same text again. */
export function tokenLines(code: string): Token[][] {
  let line: Token[] = [];
  const lines = [line];
  function add(kind: TokenKind, text: string) {
    for (const [at, part] of text.split('\n').entries()) {
      if (at > 0) lines.push((line = []));
      const last = line.at(-1);
      if (last?.kind === kind) last.text += part;
      else if (part) line.push({ kind, text: part });
    }
  }
  let end = 0;
  for (const match of code.matchAll(grammar)) {
    add('plain', code.slice(end, match.index));
    add(kindOf(match.groups), match[0]);
    end = match.index + match[0].length;
  }
  add('plain', code.slice(end));
  return lines;
}
