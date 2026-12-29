import { Reorder } from 'motion/react';
import { useId, useState, type KeyboardEvent } from 'react';
import { keyTarget, moveItem, sameOrder } from '@/registry/core/order';
import { cn } from '@/registry/core/utils';
import { ReorderRow } from './reorder-list.row';
import { reorderListStyles as styles } from './reorder-list.styles';
import type { ReorderListProps } from './reorder-list.types';
import { playSound } from '@/registry/core/sound';

export function ReorderList({
  items,
  onOrderChange,
  label,
  className,
  ...props
}: ReorderListProps) {
  const helpId = useId();
  /** The order during a drag. Yours changes once, at the end. */
  const [draft, setDraft] = useState<readonly string[] | null>(null);
  const [news, setNews] = useState('');
  const ids = items.map((item) => item.id);
  const order = draft ?? ids;
  const shown = order.flatMap((id) => items.find((item) => item.id === id) ?? []);

  function finish(next: readonly string[], moved: string) {
    setDraft(null);
    if (sameOrder(next, ids)) return;
    playSound('drop');
    const name = items.find((item) => item.id === moved)?.label ?? '';
    setNews(`${name} is now ${next.indexOf(moved) + 1} of ${next.length}`);
    onOrderChange(next.flatMap((id) => items.find((item) => item.id === id) ?? []));
  }

  function onKeyDown(event: KeyboardEvent, id: string) {
    const from = ids.indexOf(id);
    const to = keyTarget(event.key, from, ids.length);
    if (to === undefined || draft) return;
    event.preventDefault();
    finish(moveItem(ids, from, to), id);
  }

  return (
    <div {...props} className={cn(styles.root, className)}>
      <Reorder.Group
        axis="y"
        values={[...order]}
        onReorder={setDraft}
        aria-label={label}
        className={styles.list}
      >
        {shown.map((item, index) => (
          <ReorderRow
            key={item.id}
            item={item}
            place={index + 1}
            helpId={helpId}
            onGrab={() => setDraft(ids)}
            onDrop={() => finish(order, item.id)}
            onKeyDown={(event) => onKeyDown(event, item.id)}
          />
        ))}
      </Reorder.Group>
      <p id={helpId} hidden>
        Drag, or use the up and down arrow keys.
      </p>
      <output className="sr-only">{news}</output>
    </div>
  );
}
