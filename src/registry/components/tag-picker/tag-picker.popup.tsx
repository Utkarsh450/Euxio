import { Check, Plus } from 'lucide-react';
import type { TagEntry } from './tag-picker.list';
import { tagPickerStyles as styles } from './tag-picker.styles';

interface TagListProps {
  id: string;
  label: string;
  entries: readonly TagEntry[];
  active: number;
  chosen: readonly string[];
  onPoint: (index: number) => void;
  onChoose: (entry: TagEntry) => void;
}

export function TagList({ id, label, entries, active, chosen, onPoint, onChoose }: TagListProps) {
  return (
    <div id={id} role="listbox" aria-label={label} aria-multiselectable>
      {entries.map((entry, index) => (
        // The keyboard works through the field, so the options need no focus of their own.
        <div
          key={entry.kind === 'tag' ? entry.tag.id : 'create'}
          id={`${id}-${index}`}
          role="option"
          tabIndex={-1}
          aria-selected={entry.kind === 'tag' && chosen.includes(entry.tag.id)}
          data-active={index === active ? '' : undefined}
          onPointerMove={() => onPoint(index)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onChoose(entry)}
          onKeyDown={() => {}}
          className={styles.option}
        >
          {entry.kind === 'tag' ? (
            <>
              <span
                aria-hidden
                style={{ backgroundColor: entry.tag.color }}
                className={styles.dot}
              />
              <span className={styles.name}>{entry.tag.label}</span>
              {chosen.includes(entry.tag.id) && <Check aria-hidden className={styles.check} />}
            </>
          ) : (
            <>
              <Plus aria-hidden className={styles.check} />
              <span className={styles.name}>Create “{entry.label}”</span>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
