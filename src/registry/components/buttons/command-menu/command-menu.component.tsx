import { Search } from 'lucide-react';
import { motion } from 'motion/react';
import { useId, useRef, useState } from 'react';
import { arrowIndex } from '@/registry/core/arrow-keys';
import { cn } from '@/registry/core/utils';
import { CommandOption } from './command-menu.option';
import { searchGroups } from './command-menu.search';
import { commandMenuStyles as styles } from './command-menu.styles';
import type { CommandMenuProps } from './command-menu.types';

/** Every action in one searchable list. */
export function CommandMenu({
  groups,
  onSelect,
  label = 'Commands',
  placeholder = 'Type a command',
  emptyText = 'Nothing found. Try another word.',
  className,
  ...props
}: CommandMenuProps) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const found = searchGroups(groups, query);
  const items = found.flatMap((group) => group.items);
  const active = items[chosen] ?? items[0];
  const optionId = (itemId: string) => `${id}-${itemId}`;

  function moveTo(index: number) {
    setChosen(index);
    const next = items[index];
    // The first one also brings the name of its group back into view.
    if (index === 0) list.current?.scrollTo?.({ top: 0 });
    else if (next)
      document.getElementById(optionId(next.id))?.scrollIntoView?.({ block: 'nearest' });
  }

  return (
    <div {...props} className={cn(styles.root, className)}>
      <div className={styles.search}>
        <Search aria-hidden className={styles.searchIcon} />
        <input
          type="text"
          role="combobox"
          aria-label={label}
          aria-expanded
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={active && optionId(active.id)}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setChosen(0);
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === 'Enter' && active) {
              event.preventDefault();
              onSelect(active);
              return;
            }
            // Home and End belong to the text.
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            event.preventDefault();
            if (active) moveTo(arrowIndex(event.key, items.indexOf(active), items.length) ?? 0);
          }}
          className={styles.input}
        />
      </div>
      <motion.div
        layoutScroll
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        className={styles.list}
      >
        {found.map((group) => (
          <div key={group.label} role="group" aria-label={group.label}>
            <p aria-hidden className={styles.group}>
              {group.label}
            </p>
            {group.items.map((item) => (
              <CommandOption
                key={item.id}
                id={optionId(item.id)}
                item={item}
                highlightId={`${id}-highlight`}
                isActive={item === active}
                onPoint={() => setChosen(items.indexOf(item))}
                onChoose={() => onSelect(item)}
              />
            ))}
          </div>
        ))}
      </motion.div>
      {items.length === 0 && <p className={styles.empty}>{emptyText}</p>}
      <output className="sr-only">{items.length === 0 ? emptyText : ''}</output>
    </div>
  );
}
