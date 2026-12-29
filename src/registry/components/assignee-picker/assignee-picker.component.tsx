import { Check, ChevronDown, UserPlus } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { arrowIndex } from '@/registry/core/arrow-keys';
import { useDismiss } from '@/registry/core/dismiss';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { chosenPeople, initials, toggleId } from './assignee-picker.people';
import { assigneePickerStyles as styles } from './assignee-picker.styles';
import type { AssigneePickerProps } from './assignee-picker.types';

const AVATAR = 32;
const OVERLAP = 10;
/** The circle pops, but the button's width never overshoots. */
const popIn = { ...spring, scale: { ...spring, bounce: 0.3 } } as const;

/** Moves between people with the arrow keys. Tab and Space keep working too. */
function moveFocus(event: KeyboardEvent<HTMLInputElement>) {
  const boxes = Array.from(
    event.currentTarget.closest('fieldset')?.querySelectorAll('input') ?? [],
  );
  const next = arrowIndex(event.key, boxes.indexOf(event.currentTarget), boxes.length);
  if (next === undefined) return;
  event.preventDefault();
  boxes[next]?.focus();
}

/** Choose people from a list and see them stack up on the button. */
export function AssigneePicker({
  people,
  value,
  onValueChange,
  label = 'Assignees',
  placeholder = 'Assign',
  maxShown = 4,
  align = 'start',
  disabled = false,
  className,
  ...props
}: AssigneePickerProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLFieldSetElement>(null);
  const listId = useId();
  const reducedMotion = useReducedMotion();
  /** A place in the row that opens and closes, so the button never snaps to a new width. */
  const slot = (width: number | 'auto') => ({
    initial: { width: 0, opacity: 0, scale: 0.4 },
    animate: { width, opacity: 1, scale: 1 },
    exit: { width: 0, opacity: 0, scale: 0.4 },
    transition: reducedMotion ? instant : popIn,
  });
  const chosen = chosenPeople(people, value);
  const shown = chosen.slice(0, maxShown);
  const hidden = chosen.length - shown.length;
  const names = chosen.map(({ name }) => name).join(', ');

  useDismiss(open, root, (reason) => {
    setOpen(false);
    if (reason === 'escape') trigger.current?.focus();
  });
  useEffect(() => {
    if (open) list.current?.querySelector('input')?.focus();
  }, [open]);

  return (
    <div {...props} ref={root} className={cn(styles.root, className)}>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        aria-label={`${label}: ${names || 'nobody'}`}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen(!open)}
        className={styles.trigger}
      >
        <span aria-hidden className={styles.avatars}>
          <AnimatePresence initial={false}>
            {chosen.length === 0 && (
              <motion.span key="nobody" {...slot('auto')} className={styles.placeholderSlot}>
                <span className={styles.placeholder}>
                  <UserPlus className={styles.icon} />
                  {placeholder}
                </span>
              </motion.span>
            )}
            {shown.map((person, index) => (
              <motion.span
                key={`person-${person.id}`}
                {...slot(index === 0 ? AVATAR : AVATAR - OVERLAP)}
                className={styles.slot}
              >
                <span className={cn(styles.avatar, styles.stacked)}>
                  {person.avatar ?? initials(person.name)}
                </span>
              </motion.span>
            ))}
            {hidden > 0 && (
              <motion.span key="more" {...slot(AVATAR - OVERLAP)} className={styles.slot}>
                <span className={cn(styles.avatar, styles.stacked, styles.more)}>+{hidden}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        <ChevronDown aria-hidden className={cn(styles.chevron, open && styles.chevronOpen)} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.fieldset
            ref={list}
            id={listId}
            aria-label={label}
            initial={{ opacity: 0, scale: 0.94, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0, pointerEvents: 'auto' }}
            exit={{ opacity: 0, scale: 0.96, y: -4, pointerEvents: 'none' }}
            transition={reducedMotion ? instant : spring}
            className={cn(styles.list, styles[align])}
          >
            {people.map((person) => (
              <label key={person.id} className={styles.row}>
                <input
                  type="checkbox"
                  checked={value.includes(person.id)}
                  onChange={() => onValueChange(toggleId(value, person.id))}
                  onKeyDown={moveFocus}
                  className="sr-only"
                />
                <span aria-hidden className={styles.avatar}>
                  {person.avatar ?? initials(person.name)}
                </span>
                <span className={styles.text}>
                  <span className={styles.name}>{person.name}</span>
                  {person.detail && <span className={styles.detail}>{person.detail}</span>}
                </span>
                <span aria-hidden className={styles.box}>
                  <Check className={styles.check} />
                </span>
              </label>
            ))}
          </motion.fieldset>
        )}
      </AnimatePresence>
    </div>
  );
}
