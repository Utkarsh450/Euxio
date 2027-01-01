import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { agentBrowserStyles as styles } from './agent-browser.styles';
import type { AgentPointer } from './agent-browser.types';

const glide = { type: 'spring', bounce: 0.12, visualDuration: 0.55 } as const;

/** Glides from place to place. The layer is as large as the page, so moving by percent is enough. */
export function BrowserPointer({ agent, pointer }: { agent: string; pointer: AgentPointer }) {
  const still = useReducedMotion() ?? false;
  const { x, y, clicks = 0 } = pointer;
  return (
    <motion.div
      aria-hidden
      data-pointer=""
      initial={{ x: `${x}%`, y: `${y}%`, opacity: 0 }}
      animate={{ x: `${x}%`, y: `${y}%`, opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={still ? { duration: 0 } : glide}
      className={styles.pointer}
    >
      <AnimatePresence>
        {clicks > 0 && !still && (
          <motion.span
            key={clicks}
            initial={{ scale: 0.3, opacity: 0.9 }}
            animate={{ scale: 1.25, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, delay: 0.42, ease: 'easeOut' }}
            style={{ borderColor: 'var(--pointer)' }}
            className={styles.ring}
          />
        )}
      </AnimatePresence>
      <svg viewBox="0 0 20 20" className={styles.arrow}>
        <path
          d="M3 2.2 16.6 8.4c.8.4.7 1.5-.1 1.8l-5.2 1.6-2.2 5c-.4.8-1.5.7-1.8-.1L1.8 3.5C1.5 2.6 2.3 1.9 3 2.2Z"
          fill="var(--pointer)"
          stroke="#fff"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
      <span style={{ background: 'var(--pointer)' }} className={styles.name}>
        {agent}
      </span>
    </motion.div>
  );
}
