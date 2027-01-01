import { useEffect, useState, type RefObject } from 'react';
import { boxIn, type Box } from '@/registry/core/box';

export interface Layout {
  boxes: ReadonlyMap<string, Box>;
  width: number;
  height: number;
  /** The columns lie below each other. */
  down: boolean;
}

/** Where every card lies, again after each change of its size. Null until the first look. */
export function useMapLayout(board: RefObject<HTMLElement | null>, cards: string): Layout | null {
  const [layout, setLayout] = useState<Layout | null>(null);
  useEffect(() => {
    const root = board.current;
    if (!root) return undefined;
    const nodes = [...root.querySelectorAll<HTMLElement>('[data-node]')];
    const look = () => {
      setLayout({
        boxes: new Map(
          nodes.map((node) => [
            node.dataset['node'] ?? '',
            boxIn(root, node.getBoundingClientRect()),
          ]),
        ),
        width: root.offsetWidth,
        height: root.offsetHeight,
        down: getComputedStyle(root).flexDirection === 'column',
      });
    };
    const sizes = new ResizeObserver(look);
    for (const element of [root, ...nodes]) sizes.observe(element);
    return () => sizes.disconnect();
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- other cards need a new look
  }, [board, cards]);
  return layout;
}
