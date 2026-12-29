import { cn } from '@/registry/core/utils';
import { useOpenRow } from './expandable-list.hook';
import { ExpandableRow } from './expandable-list.row';
import { expandableListStyles as styles } from './expandable-list.styles';
import type { ExpandableListProps } from './expandable-list.types';

/** Rows that grow into a card where they are. Opening one closes the other. */
export function ExpandableList({
  items,
  openId: controlled,
  defaultOpenId = null,
  onOpenChange,
  className,
  ...props
}: ExpandableListProps) {
  const { openId, toggle } = useOpenRow(controlled, defaultOpenId, onOpenChange);
  return (
    <ul {...props} className={cn(styles.root, className)}>
      {items.map((item) => (
        <ExpandableRow
          key={item.id}
          item={item}
          open={item.id === openId}
          onToggle={() => toggle(item.id)}
        />
      ))}
    </ul>
  );
}
