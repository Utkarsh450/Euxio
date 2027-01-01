import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRef, useState } from 'react';
import { Action } from '@/registry/core/agent-action';
import { useAsyncAction } from '@/registry/core/async-status';
import { hueAt, tints } from '@/registry/core/hues';
import { useKeepFocus } from '@/registry/core/keep-focus';
import { instant, spring } from '@/registry/core/motion';
import { playSound } from '@/registry/core/sound';
import { cn } from '@/registry/core/utils';
import { roomState, sharesOf, tokenText, usedBy } from './agent-context.room';
import { agentContextStyles as styles } from './agent-context.styles';
import type { AgentContextProps } from './agent-context.types';

const folded = { height: 0, opacity: 0 };

/** Everything a model keeps in mind. The bar and the list show the same parts in the same shades. */
export function AgentContext({
  title,
  parts,
  limit,
  onRemove,
  onMakeRoom,
  warnAt = 0.8,
  className,
  ...props
}: AgentContextProps) {
  const root = useRef<HTMLElement>(null);
  useKeepFocus(root);
  const still = useReducedMotion() ?? false;
  const transition = still ? instant : spring;
  const [over, setOver] = useState<string | null>(null);
  const { status, error, run } = useAsyncAction();
  const used = usedBy(parts);
  const state = roomState(used, limit, warnAt);
  const shares = sharesOf(parts, limit);
  const words = {
    fine: `${tokenText(limit - used)} free`,
    tight: `Nearly full, ${tokenText(limit - used)} free`,
    over: `${tokenText(used - limit)} too much`,
  }[state];

  return (
    <section
      {...props}
      ref={root}
      tabIndex={-1}
      aria-label={`Context of ${title}`}
      className={cn(styles.root, className)}
    >
      <div className={styles.head}>
        <p className={styles.title}>{title}</p>
        <p className={styles.used}>
          <span className={styles.usedNow}>{tokenText(used)}</span> of {tokenText(limit)}
        </p>
      </div>
      <div aria-hidden className={styles.bar}>
        {parts.map(({ id }, index) => (
          <motion.span
            key={id}
            initial={false}
            animate={{ width: `${shares[index] ?? 0}%` }}
            transition={transition}
            style={{
              backgroundColor: hueAt(index),
              opacity: over === null || over === id ? 1 : 0.3,
            }}
            className={styles.piece}
          />
        ))}
      </div>
      <ul aria-label="Parts" className={styles.list}>
        <AnimatePresence initial={false}>
          {parts.map(({ id, label, note, icon, tokens, fixed }, index) => (
            <motion.li
              key={id}
              initial={folded}
              animate={{ height: 'auto', opacity: 1 }}
              exit={folded}
              transition={transition}
              className={styles.row}
            >
              <div
                onPointerEnter={() => setOver(id)}
                onPointerLeave={() => setOver(null)}
                className={styles.part}
              >
                <span
                  aria-hidden
                  style={{ backgroundColor: hueAt(index) }}
                  className={styles.swatch}
                />
                {icon && (
                  <span aria-hidden className={styles.icon}>
                    {icon}
                  </span>
                )}
                <span className={styles.label}>{label}</span>
                {note && <span className={styles.note}>{note}</span>}
                <span className={styles.tokens}>{tokenText(tokens)}</span>
                {onRemove &&
                  (fixed ? (
                    <span className={styles.stays} />
                  ) : (
                    <button
                      type="button"
                      aria-label={`Take out ${label}`}
                      onClick={() => {
                        playSound('remove');
                        setOver(null);
                        // The button goes away, and the keyboard goes on from the card.
                        root.current?.focus({ preventScroll: true });
                        onRemove(id);
                      }}
                      className={styles.remove}
                    >
                      <X aria-hidden className="size-3.5" />
                    </button>
                  ))}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div
        className={cn(styles.foot, state !== 'fine' && tints[state === 'over' ? 'red' : 'amber'])}
      >
        <p aria-live="polite" className={styles.words}>
          {error ?? words}
        </p>
        {onMakeRoom && state !== 'fine' && (
          <Action
            look="outline"
            busy={status === 'pending'}
            waits={status === 'pending'}
            onClick={() => void run((signal) => onMakeRoom({ signal }))}
          >
            Make room
          </Action>
        )}
      </div>
    </section>
  );
}
