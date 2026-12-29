import { Check } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState } from 'react';
import { Action } from '@/registry/core/agent-action';
import { useAsyncAction } from '@/registry/core/async-status';
import { tints } from '@/registry/core/hues';
import { instant, spring } from '@/registry/core/motion';
import { playSound } from '@/registry/core/sound';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { splitIssues, titleFor } from './security-check.pieces';
import { Shield } from './security-check.shield';
import { securityCheckStyles as styles } from './security-check.styles';
import type { SecurityCheckProps, SecurityIssue } from './security-check.types';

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
  const titleId = useId();
  const title = useRef<HTMLParagraphElement>(null);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const still = useReducedMotion() ?? false;
  const [busy, setBusy] = useState<string | null>(null);
  const { status, error, run } = useAsyncAction();
  const { open, closed } = splitIssues(issues, solved);
  const isBusy = status === 'pending';

  async function solve(id: string) {
    if (isBusy) return;
    setBusy(id);
    const { ok } = await run((signal) => onSolve?.(id, { signal }));
    if (!ok) return;
    playSound(open.length === 1 ? 'success' : 'tick');
    // Its button goes away, so the keyboard goes on with the next one, or ends at the title.
    const next = open.find((issue) => issue.id !== id);
    (next ? buttons.current.get(next.id) : title.current)?.focus();
    onSolvedChange([...solved, id]);
  }

  function sideOf({ id, label, action = 'Fix' }: SecurityIssue) {
    if (solved.includes(id)) {
      return (
        <span className={styles.done}>
          <Check aria-hidden strokeWidth={2.6} className="size-3.5" />
          Done
        </span>
      );
    }
    const word = isBusy && busy === id ? 'Working' : action;
    return (
      <span className={styles.side}>
        <Action
          ref={(button) => {
            if (button) buttons.current.set(id, button);
            else buttons.current.delete(id);
          }}
          look="outline"
          busy={word === 'Working'}
          waits={isBusy}
          label={`${word}: ${label}`}
          onClick={() => void solve(id)}
        >
          {word}
        </Action>
      </span>
    );
  }

  return (
    <section
      {...props}
      aria-labelledby={titleId}
      style={color ? Object.assign({ '--shield': color }, style) : style}
      className={cn(styles.root, className)}
    >
      <div className={styles.head}>
        <Shield count={issues.length} solved={closed.length} still={still} />
        <div className="min-w-0">
          <p ref={title} id={titleId} tabIndex={-1} aria-live="polite" className={styles.title}>
            <TextSwap id={titleFor(open.length)}>{titleFor(open.length)}</TextSwap>
          </p>
          <span className={styles.account}>{account}</span>
        </div>
        <span
          className={cn(styles.count, tints[open.length === 0 ? 'green' : 'amber'])}
        >{`${closed.length} of ${issues.length}`}</span>
      </div>
      <ul className={styles.list}>
        {issues.map((issue) => (
          <li key={issue.id}>
            <div className={styles.issue}>
              <span className="min-w-0">
                <span className={cn(styles.label, solved.includes(issue.id) && styles.solvedLabel)}>
                  {issue.label}
                </span>
                {issue.note && <span className={styles.note}>{issue.note}</span>}
              </span>
              {sideOf(issue)}
            </div>
            <AnimatePresence initial={false}>
              {error && busy === issue.id && (
                <motion.p
                  role="alert"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={still ? instant : spring}
                  className="overflow-hidden"
                >
                  <span className={cn('block', styles.error)}>{error}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </li>
        ))}
      </ul>
    </section>
  );
}
