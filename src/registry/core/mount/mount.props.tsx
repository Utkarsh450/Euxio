import { isValidElement } from 'react';
import { PageNode } from './page-node.component';

export type Values = Readonly<Record<string, unknown>>;
export type Callback = (...values: readonly unknown[]) => unknown;

export const isCallback = (value: unknown): value is Callback => typeof value === 'function';

const isPlain = (value: object) => {
  const kind: unknown = Object.getPrototypeOf(value);
  return kind === Object.prototype || kind === null;
};

/**
 * Turns elements of the page into something React can show, also deep inside lists. A value without
 * them comes back as the very same one, so nothing starts over because of it.
 */
export function toReact(value: unknown): unknown {
  if (isCallback(value)) return withPageResult(value);
  if (typeof value !== 'object' || value === null || isValidElement(value)) return value;
  if (value instanceof Node) return <PageNode node={value} />;
  if (Array.isArray(value)) {
    const items = value.map(toReact);
    return items.some((item, at) => item !== value[at]) ? items : value;
  }
  if (!isPlain(value)) return value;
  const entries = Object.entries(value).map(([name, one]) => [name, one, toReact(one)] as const);
  return entries.some(([, before, after]) => before !== after)
    ? Object.fromEntries(entries.map(([name, , after]) => [name, after]))
    : value;
}

const known = new WeakMap<Callback, Callback>();

/** A function may return an element too. The same function always gets the same wrapper. */
function withPageResult(run: Callback): unknown {
  if (!known.has(run)) {
    known.set(
      run,
      new Proxy(run, {
        apply(target, self, values) {
          const result: unknown = Reflect.apply(target, self, values);
          return result instanceof Node ? <PageNode node={result} /> : result;
        },
      }),
    );
  }
  return known.get(run);
}

/** `color: red; --size: 2px` as React wants it. */
export function styleFrom(text: string): Record<string, string> {
  const { style } = document.createElement('i');
  style.cssText = text;
  return Object.fromEntries(
    Array.from(style, (name) => [
      name.startsWith('--')
        ? name
        : name.replaceAll(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()),
      style.getPropertyValue(name),
    ]),
  );
}

/** Other frameworks write `class`, a style as text, and names with dashes. */
export function readProps(values: Values): Values {
  const props: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(values)) {
    if (key === 'class') props['className'] = value;
    else if (key === 'style' && typeof value === 'string') props['style'] = styleFrom(value);
    else if (/^(?:aria|data)-/.test(key)) props[key] = value;
    else {
      const name = key.replaceAll(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
      props[name] = toReact(value);
    }
  }
  return props;
}

/** `onValueChange` reports `value`, and `onOpenChange` reports `open`. */
export function valueNameOf(handler: string): string | null {
  const name = /^on([A-Z]\w*)Change$/.exec(handler)?.[1];
  return name ? name.charAt(0).toLowerCase() + name.slice(1) : null;
}
