import { useRef, useState } from 'react';
import { removeItem, toggleItem } from './checklist.items';
import type { ChecklistItem } from './checklist.types';
import { playSound } from '@/registry/core/sound';

/** Keeps a list in memory. Swap it for your own state to save the items. */
export function useChecklist(initial: readonly ChecklistItem[] = []) {
  const [items, setItems] = useState(initial);
  const added = useRef(0);

  return {
    items,
    onToggle: (id: string) => {
      playSound(items.find((item) => item.id === id)?.done ? 'off' : 'on');
      setItems((now) => toggleItem(now, id));
    },
    onRemove: (id: string) => setItems((now) => removeItem(now, id)),
    onAdd: (text: string) => {
      added.current += 1;
      const id = `added-${added.current}`;
      setItems((now) => [...now, { id, text, done: false }]);
    },
  };
}
