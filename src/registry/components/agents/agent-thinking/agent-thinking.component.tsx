import { ChevronRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';
import { useContentHeight } from '@/registry/core/content-height';
import { instant, spring } from '@/registry/core/motion';
import { useOpen } from '@/registry/core/open-state';
import { PixelMark } from '@/registry/core/pixel-mark';
import { cn } from '@/registry/core/utils';
import { agentThinkingStyles as styles } from './agent-thinking.styles';
import { spent, spentInWords } from './agent-thinking.time';
import type { AgentThinkingProps } from './agent-thinking.types';

/** While it thinks, the last thoughts pass by in a small window. Opened, all of them are there. */
export function AgentThinking({
  thoughts,
  running,
  seconds,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  className,
  ...props
}: AgentThinkingProps) {
  const id = useId();
  const still = useReducedMotion() ?? false;
  const [open, change] = useOpen(controlled, defaultOpen, onOpenChange);
  const { ref, height } = useContentHeight();
  const move = still ? instant : spring;
  const peeks = running && !open;
  return (
    <section {...props} aria-label="Thinking" className={cn(styles.root, className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => change(!open)}
        className={styles.button}
      >
        <PixelMark activity={running ? 'thinking' : 'done'} />
        <span className={styles.label}>{running ? 'Thinking' : 'Thought for'}</span>{' '}
        <span aria-hidden className={styles.time}>
          {spent(seconds)}
        </span>
        {!running && <span className="sr-only">{spentInWords(seconds)}</span>}
        <ChevronRight aria-hidden className={styles.arrow} />
      </button>
      <motion.div
        id={id}
        inert={!open && !running}
        initial={false}
        animate={{
          height: peeks ? 116 : open ? (height ?? 'auto') : 0,
          opacity: peeks || open ? 1 : 0,
        }}
        transition={move}
        className={styles.clip}
      >
        {/* The same list all the time. Only its place changes, so it is always measured. */}
        <div className={peeks ? styles.window : undefined}>
          <motion.div
            initial={false}
            // It grows at its end, so in the window everything glides up by just that much.
            animate={{ height: peeks ? (height ?? 'auto') : 'auto' }}
            transition={peeks ? move : instant}
            className={peeks ? styles.flow : undefined}
          >
            <div ref={ref}>
              <ol className={styles.list}>
                {thoughts.map((thought, index) => (
                  <li
                    key={thought.id}
                    className={cn(
                      styles.thought,
                      running && index === thoughts.length - 1 && styles.latest,
                    )}
                  >
                    {thought.text}
                  </li>
                ))}
              </ol>
            </div>
          </motion.div>
        </div>
      </motion.div>
      <output className="sr-only">
        {running ? 'Thinking' : `Finished thinking after ${spentInWords(seconds)}`}
      </output>
    </section>
  );
}
