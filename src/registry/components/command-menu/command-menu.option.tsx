import { motion, useReducedMotion } from 'motion/react';
import { instant } from '@/registry/core/motion';
import { commandMenuStyles as styles } from './command-menu.styles';
import type { CommandItem } from './command-menu.types';

const glide = { type: 'spring', bounce: 0.12, visualDuration: 0.2 } as const;

interface CommandOptionProps {
  id: string;
  item: CommandItem;
  isActive: boolean;
  /** The same for all options, so the highlight travels between them. */
  highlightId: string;
  onPoint: () => void;
  onChoose: () => void;
}

export function CommandOption({
  id,
  item,
  isActive,
  highlightId,
  onPoint,
  onChoose,
}: CommandOptionProps) {
  const reducedMotion = useReducedMotion();
  const { label, icon, color = 'var(--primary)', shortcut } = item;
  return (
    // The keyboard works through the field, so the options need no focus of their own.
    <div
      id={id}
      role="option"
      tabIndex={-1}
      aria-selected={isActive}
      onPointerMove={onPoint}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onChoose}
      onKeyDown={() => {}}
      className={styles.option}
    >
      {isActive && (
        <motion.span
          aria-hidden
          layoutId={highlightId}
          transition={reducedMotion ? instant : glide}
          className={styles.highlight}
        />
      )}
      {icon && (
        <span
          aria-hidden
          style={{
            backgroundImage: `linear-gradient(160deg, color-mix(in oklab, ${color} 78%, white), ${color})`,
          }}
          className={styles.tile}
        >
          {icon}
        </span>
      )}
      <span className={styles.label}>{label}</span>
      {shortcut && (
        <span aria-hidden className={styles.keys}>
          {shortcut.map((key) => (
            <kbd key={key} className={styles.key}>
              {key}
            </kbd>
          ))}
        </span>
      )}
    </div>
  );
}
