import { createElement, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type { Mounted, MountProps } from './mount.types';
import { isCallback, readProps, valueNameOf, type Callback, type Values } from './mount.props';

/** Keeps what the element held together, so it can move into the component and back. */
function takeContent(element: Element) {
  const nodes = [...element.childNodes];
  const isEmpty = nodes.every(
    (node) => node.nodeType === Node.COMMENT_NODE || !node.textContent?.trim(),
  );
  if (isEmpty && element.childElementCount === 0) return null;
  const content = document.createElement('span');
  content.style.display = 'contents';
  content.append(...nodes);
  return content;
}

/**
 * Shows a component inside any element of a page, without React around it. This is all that Vue,
 * Svelte, Angular and plain pages need.
 */
export function mount<Props extends object>(
  Component: ComponentType<Props>,
  element: Element,
  props: MountProps<Props>,
): Mounted<Props> {
  const content = takeContent(element);
  // Plain pages have a reset only for what lies in here.
  element.setAttribute('data-interaction', '');
  const root = createRoot(element);
  let given: Values = { ...props };
  let gone = false;
  let settling: ReturnType<typeof setTimeout> | undefined;

  /** The component with everything it was given, and with `early` values on top. */
  function draw(early: Values = {}) {
    const ready: Record<string, unknown> = {
      ...readProps({ ...(content && { children: content }), ...given }),
      ...early,
    };
    for (const [name, handler] of Object.entries(ready)) {
      const value = valueNameOf(name);
      if (value && ready[value] !== undefined && isCallback(handler)) {
        ready[name] = (next: unknown, ...rest: unknown[]) => report(handler, value, next, rest);
      }
    }
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the caller's types checked them
    return createElement(Component, ready as Props);
  }

  /**
   * React wants the new value before the event is over, or the caret of a text field jumps. Other
   * frameworks answer a moment later, so it is shown at once, and then what they really gave.
   */
  function report(handler: Callback, name: string, next: unknown, rest: readonly unknown[]) {
    root.render(draw({ [name]: next }));
    clearTimeout(settling);
    settling = setTimeout(() => !gone && root.render(draw()), 0);
    handler(next, ...rest);
  }

  function give(next: Values) {
    given = next;
    if (!gone) root.render(draw());
  }

  // At once, so the element is ready on the next line.
  flushSync(() => root.render(draw()));
  return {
    update: (some) => give({ ...given, ...some }),
    replace: (all) => give({ ...all }),
    unmount() {
      if (gone) return;
      gone = true;
      clearTimeout(settling);
      root.unmount();
      element.removeAttribute('data-interaction');
      if (content) element.append(...content.childNodes);
    },
  };
}
