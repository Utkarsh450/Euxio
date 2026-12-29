export interface PropInfo {
  name: string;
  type: string;
  required: boolean;
  /** As written in the code, or null when there is none. */
  default: string | null;
  text: string;
}

const opens = '({[<';
const closes = ')}]>';

/** Where the block that starts at `from` ends, or where `end` stands outside every bracket. */
function findEnd(source: string, from: number, end: string): number {
  let depth = 0;
  for (let at = from; at < source.length; at += 1) {
    const letter = source[at] ?? '';
    if (depth === 0 && letter === end) return at;
    if (opens.includes(letter)) depth += 1;
    // The arrow of a function type is not a bracket.
    else if (closes.includes(letter) && source[at - 1] !== '=') depth -= 1;
  }
  throw new Error(`No "${end}" found`);
}

/** The values written in the component itself, like `speed = 40`. */
function readDefaults(name: string, component: string): Map<string, string> {
  const start = component.indexOf(`}: ${name}`);
  const list = component.slice(component.lastIndexOf('({', start) + 2, Math.max(0, start));
  const found = list.matchAll(/^\s*'?([\w-]+)'?(?:: \w+)? = ('[^']*'|[^,\n]+),?$/gm);
  // A name from inside the code says nothing to people who only read the table.
  const plain = /^(?:['\d[]|true$|false$|null$)/;
  return new Map(
    [...found]
      .map(([, prop = '', value = '']) => [prop, value] as const)
      .filter(([, value]) => plain.test(value)),
  );
}

/** Reads the first `…Props` interface, so the table on the site can never be out of date. */
export function readProps(types: string, component: string): PropInfo[] {
  const head = /export interface (\w+Props)\b[^{]*\{/.exec(types);
  if (!head) throw new Error('No props found');
  const defaults = readDefaults(head[1] ?? '', component);
  const start = head.index + head[0].length;
  const body = types.slice(start, findEnd(types, start, '}'));
  const props: PropInfo[] = [];
  let at = 0;
  let text = '';
  while (at < body.length) {
    const rest = body.slice(at);
    const skip = /^\s+/.exec(rest)?.[0].length ?? 0;
    const comment = /^\/\*\*([\s\S]*?)\*\//.exec(rest);
    if (skip) at += skip;
    else if (comment) {
      text = (comment[1] ?? '').replaceAll(/\s*\n\s*\*?\s*/g, ' ').trim();
      at += comment[0].length;
    } else {
      const end = findEnd(body, at, ';');
      const member = /^'?([\w-]+)'?(\?)?:\s*([\s\S]+)$/.exec(body.slice(at, end));
      if (!member) throw new Error(`Cannot read "${body.slice(at, end)}"`);
      const [, name = '', optional, type = ''] = member;
      props.push({
        name,
        type: type
          .replaceAll(/\s+/g, ' ')
          .replaceAll(/\( | \)|,(?= \))/g, (part) => part.trim())
          .replaceAll(',)', ')'),
        required: !optional,
        default: defaults.get(name) ?? null,
        text,
      });
      text = '';
      at = end + 1;
    }
  }
  return props;
}
