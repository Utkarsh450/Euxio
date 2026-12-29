import { useEffect, useRef, useState, type RefObject } from 'react';

/** The shader draws no more than this. */
export const MOST_KEYS = 8;

/** The space bar presses these already. */
const PRESSED = 'a, button, input, summary, [role=button]';
const WRITING =
  'textarea, select, input:not([type=range], [type=checkbox], [type=radio], [type=button], [type=submit])';
const isWriting = () => {
  const { activeElement } = document;
  return (
    activeElement instanceof HTMLElement &&
    (activeElement.isContentEditable || activeElement.matches(WRITING))
  );
};

/** Presses the glass at the middle of a key, as if someone had touched it there. */
export function touch(key: Element) {
  const { left, top, width, height } = key.getBoundingClientRect();
  const at = {
    clientX: left + width / 2,
    clientY: top + height / 2,
    pointerType: 'touch',
    button: 0,
    bubbles: true,
  };
  key.dispatchEvent(new PointerEvent('pointerdown', at));
  key.dispatchEvent(new PointerEvent('pointerup', at));
}

/** Where the keys lie, in the units of the shader: 0,0 in the middle, and a height of 1. */
export function useKeyPlaces(root: RefObject<HTMLDivElement | null>, count: number) {
  const [places, setPlaces] = useState<Readonly<Record<string, number>>>({});
  useEffect(() => {
    const host = root.current;
    if (!host) return undefined;
    const sizes = new ResizeObserver(() => {
      const area = host.getBoundingClientRect();
      if (area.height === 0) return;
      const next: Record<string, number> = { uCount: count };
      host.querySelectorAll('[data-glass-key]').forEach((key, index) => {
        const box = key.getBoundingClientRect();
        next[`uX[${index}]`] =
          (box.left + box.width / 2 - area.left - area.width / 2) / area.height;
        next[`uY[${index}]`] =
          (area.top + area.height / 2 - box.top - box.height / 2) / area.height;
        next[`uWide[${index}]`] = box.width / 2 / area.height;
        next[`uHigh[${index}]`] = box.height / 2 / area.height;
      });
      setPlaces(next);
    });
    sizes.observe(host);
    return () => sizes.disconnect();
  }, [root, count]);
  return places;
}

/** Letters typed anywhere on the page press their key, unless someone is writing. */
export function useTyping(
  root: RefObject<HTMLDivElement | null>,
  onPress: (index: number) => void,
) {
  const latest = useRef(onPress);
  useEffect(() => {
    latest.current = onPress;
  }, [onPress]);
  useEffect(() => {
    const type = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey || isWriting()) return;
      const keys = [...(root.current?.querySelectorAll('[data-glass-key]') ?? [])];
      const index = keys.findIndex(
        (key) => key.getAttribute('data-glass-key') === event.key.toLowerCase(),
      );
      const key = keys[index];
      if (!key) return;
      if (event.key === ' ') {
        // It also scrolls the page and presses what has the focus. Only over the keys it is ours.
        const isOurs = root.current?.matches(':hover') && !document.activeElement?.matches(PRESSED);
        if (!isOurs) return;
        event.preventDefault();
      }
      touch(key);
      key.toggleAttribute('data-down', true);
      latest.current(index);
    };
    const lift = () => {
      for (const key of root.current?.querySelectorAll('[data-down]') ?? []) {
        key.removeAttribute('data-down');
      }
    };
    const events = new AbortController();
    const { signal } = events;
    window.addEventListener('keydown', type, { signal });
    window.addEventListener('keyup', lift, { signal });
    window.addEventListener('blur', lift, { signal });
    return () => events.abort();
  }, [root]);
}
