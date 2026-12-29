import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { arrowIndex } from '@/registry/core/arrow-keys';
import { useDismiss } from '@/registry/core/dismiss';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { entriesFor, tagColors, toggle, type TagEntry } from './tag-picker.list';
import { TagList } from './tag-picker.popup';
import { tagPickerStyles as styles } from './tag-picker.styles';
import type { TagPickerProps } from './tag-picker.types';

const away = { opacity: 0, scale: 0.6 };
const folded = { opacity: 0, scale: 0.97, y: -4 };

/** A field full of tags. Type to find one, Enter to add it, Backspace to take one back. */
export function TagPicker({
  options,
  value,
  onValueChange,
  onCreate,
  label = 'Tags',
  placeholder = 'Add a tag',
  disabled = false,
  className,
  ...props
}: TagPickerProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const transition = useReducedMotion() ? instant : spring;
  useDismiss(open, root, () => setOpen(false));
  const entries = entriesFor(options, query, Boolean(onCreate));
  const active = Math.min(chosen, entries.length - 1);
  const tags = value.flatMap((tagId) => options.filter((tag) => tag.id === tagId));

  function choose(entry: TagEntry) {
    if (entry.kind === 'tag') onValueChange(toggle(value, entry.tag.id));
    else onCreate?.(entry.label);
    setQuery('');
    if (query) setChosen(0);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Backspace' && !query && value.length > 0) onValueChange(value.slice(0, -1));
    const entry = entries[active];
    if (event.key === 'Enter' && open && entry) {
      event.preventDefault();
      choose(entry);
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    if (open) {
      const next = arrowIndex(event.key, active, entries.length) ?? 0;
      setChosen(next);
      document.getElementById(`${id}-list-${next}`)?.scrollIntoView?.({ block: 'nearest' });
    }
    setOpen(true);
  }

  return (
    <div {...props} ref={root} className={cn(styles.root, className)}>
      {/* A click beside the tags goes to the field. The keyboard gets there with Tab. */}
      <div
        role="presentation"
        onClick={() => input.current?.focus()}
        className={cn(styles.field, disabled && styles.disabled)}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {tags.map((tag) => (
            <motion.span
              key={tag.id}
              layout="position"
              initial={away}
              animate={{ opacity: 1, scale: 1 }}
              exit={away}
              transition={transition}
              style={tagColors(tag.color)}
              className={styles.tag}
            >
              {tag.label}
              <button
                type="button"
                disabled={disabled}
                aria-label={`Remove ${tag.label}`}
                onClick={() => {
                  onValueChange(toggle(value, tag.id));
                  input.current?.focus();
                }}
                className={styles.remove}
              >
                <X aria-hidden className={styles.removeIcon} />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `${id}-list-${active}` : undefined}
          autoComplete="off"
          disabled={disabled}
          placeholder={tags.length === 0 ? placeholder : ''}
          value={query}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setChosen(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          className={styles.input}
        />
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={folded}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={folded}
            transition={transition}
            className={styles.popup}
          >
            <TagList
              id={`${id}-list`}
              label={label}
              entries={entries}
              active={active}
              chosen={value}
              onPoint={setChosen}
              onChoose={choose}
            />
            {entries.length === 0 && <p className={styles.empty}>No tag fits “{query}”.</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
