import { Check, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { instant, spring } from '@/registry/core/motion';
import { playSound } from '@/registry/core/sound';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { splitIssues, titleFor } from './security-check.pieces';
import { Shield } from './security-check.shield';
import { securityCheckStyles as styles } from './security-check.styles';
import type { SecurityCheckProps } from './security-check.types';

const folded = { height: 0, opacity: 0 };
const unfolded = { height: 'auto', opacity: 1 };

/** What is wrong with an account, solved one by one. Each solution adds a piece to the shield. */
export function SecurityCheck({
  account,
  issues,
  solved,
  onSolvedChange,
  onSolve,
  color,
  className,
  style,
  ...props
}: SecurityCheckProps) {
  const id = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const still = useReducedMotion() ?? false;
  const transition = still ? instant : spring;
  const [showsSolved, setShowsSolved] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const { status, error, run } = useAsyncAction();
  const { open, closed } = splitIssues(issues, solved);
  const isSafe = open.length === 0;
  const isBusy = status === 'pending';

  async function solve(issue: string) {
    if (isBusy) return;
    setBusy(issue);
    const { ok } = await run((signal) => onSolve?.(issue, { signal }));
    if (!ok) return;
    playSound(open.length === 1 ? 'success' : 'tick');
    // Its button goes away, so the keyboard goes on from the title.
    title.current?.focus();
    onSolvedChange([...solved, issue]);
  }

  return (
    <section
      {...props}
      aria-labelledby={`${id}-title`}
      style={color ? Object.assign({ '--shield': color }, style) : style}
      className={cn(styles.root, className)}
    >
      <div className={styles.inside}>
        <div className={styles.head}>
          <span className="truncate">{account}</span>
          <span className={styles.badge}>
            <span
              aria-hidden
              style={{ backgroundColor: isSafe ? 'var(--shield)' : '#e08a1e' }}
              className={styles.dot}
            />
            <TextSwap id={isSafe ? 'safe' : 'open'}>
              {isSafe ? 'Protected' : 'Needs attention'}
            </TextSwap>
          </span>
        </div>
        <Shield count={issues.length} solved={closed.length} still={still} />
        <h3
          ref={title}
          id={`${id}-title`}
          tabIndex={-1}
          className={cn(styles.title, 'outline-none')}
        >
          <TextSwap id={titleFor(open.length)}>{titleFor(open.length)}</TextSwap>
        </h3>
        <ul aria-label="To solve" className={styles.list}>
          <AnimatePresence initial={false}>
            {open.map((issue) => (
              <motion.li
                key={issue.id}
                initial={folded}
                animate={unfolded}
                exit={folded}
                transition={transition}
                className={styles.row}
              >
                <div className={styles.issue}>
                  <span className="min-w-0">
                    <span className={styles.label}>{issue.label}</span>
                    {issue.note && <span className={styles.note}>{issue.note}</span>}
                  </span>
                  <button
                    type="button"
                    aria-disabled={isBusy}
                    aria-label={`${issue.action ?? 'Fix'}: ${issue.label}`}
                    onClick={() => void solve(issue.id)}
                    className={styles.solve}
                  >
                    {isBusy && busy === issue.id ? 'Working' : (issue.action ?? 'Fix')}
                  </button>
                </div>
                {error && busy === issue.id && (
                  <p role="alert" className={styles.error}>
                    {error}
                  </p>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {closed.length > 0 && (
          <div>
            <button
              type="button"
              aria-expanded={showsSolved}
              aria-controls={`${id}-solved`}
              onClick={() => setShowsSolved(!showsSolved)}
              className={styles.toggle}
            >
              Solved ({closed.length})
              <ChevronDown
                aria-hidden
                data-open={showsSolved ? '' : undefined}
                className={styles.arrow}
              />
            </button>
            <motion.ul
              id={`${id}-solved`}
              aria-label="Solved"
              inert={!showsSolved}
              initial={false}
              animate={showsSolved ? unfolded : folded}
              transition={transition}
              className="overflow-hidden"
            >
              {closed.map((issue) => (
                <li key={issue.id} className={styles.solved}>
                  <Check aria-hidden strokeWidth={2.6} className={styles.tick} />
                  {issue.label}
                </li>
              ))}
            </motion.ul>
          </div>
        )}
      </div>
    </section>
  );
}
