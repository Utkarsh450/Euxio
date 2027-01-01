import { useState, type PointerEvent } from 'react';
import type { ShowcaseItem } from '@/modules/library/showcase';

export const PEEK_HEIGHT = 264;

/** Beside the middle of the row, without leaving the sidebar at either end. */
export function peekTop({ middle, height, room }: Record<'middle' | 'height' | 'room', number>) {
  return Math.max(0, Math.min(middle - height / 2, room - height));
}

export interface Peek {
  item: ShowcaseItem;
  top: number;
}

/** Which component to show a picture of, and where. Only a mouse can point without choosing. */
export function useNavPeek() {
  const [peek, setPeek] = useState<Peek | null>(null);
  const [wasUsed, setWasUsed] = useState(false);
  return {
    peek,
    /** True from the first picture on. */
    wasUsed,
    hide: () => setPeek(null),
    show: (item: ShowcaseItem, event: PointerEvent<HTMLElement>) => {
      const nav = event.currentTarget.closest('nav');
      if (event.pointerType !== 'mouse' || !nav) return;
      setWasUsed(true);
      const row = event.currentTarget.getBoundingClientRect();
      const frame = nav.getBoundingClientRect();
      const middle = row.top + row.height / 2 - frame.top;
      setPeek({ item, top: peekTop({ middle, height: PEEK_HEIGHT, room: frame.height }) });
    },
  };
}
