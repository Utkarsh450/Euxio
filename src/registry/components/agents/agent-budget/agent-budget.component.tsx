import { motion, useReducedMotion } from 'motion/react';
import { useRef } from 'react';
import { Action } from '@/registry/core/agent-action';
import { useContentHeight } from '@/registry/core/content-height';
import { hueAt, tints } from '@/registry/core/hues';
import { useKeepFocus } from '@/registry/core/keep-focus';
import { instant, spring } from '@/registry/core/motion';
import { RollingNumber } from '@/registry/core/rolling-number';
import { playSound } from '@/registry/core/sound';
import { cn } from '@/registry/core/utils';
import { budgetState, moneyText, raised, shareOf, spentOn } from './agent-budget.money';
import { agentBudgetStyles as styles } from './agent-budget.styles';
import type { AgentBudgetProps } from './agent-budget.types';

const steps = [5, 20];
const stateWords = { close: 'Almost there', reached: 'Limit reached', done: 'Done' } as const;
const stateTint = { close: 'amber', reached: 'red', done: 'green' } as const;

/** What a run costs while it runs. At its limit it waits for a person, and says what that would cost. */
export function AgentBudget({
  title,
  lines,
  limit,
  currency = 'USD',
  status,
  onLimitChange,
  onStop,
  raises = steps,
  className,
  ...props
}: AgentBudgetProps) {
  const root = useRef<HTMLElement>(null);
  useKeepFocus(root);
  const transition = (useReducedMotion() ?? false) ? instant : spring;
  const { ref, height } = useContentHeight();
  const spent = spentOn(lines);
  const state = budgetState(spent, limit, status);
  const asks = state === 'reached';
  const money = (amount: number) => moneyText(amount, currency);
  const round = (amount: number) => moneyText(amount, currency, true);

  return (
    <section
      {...props}
      ref={root}
      tabIndex={-1}
      aria-label={`Cost of ${title}`}
      className={cn(styles.root, className)}
    >
      <div>
        <p className={styles.title}>{title}</p>
        <p className={styles.amount}>
          <RollingNumber value={spent} format={money} className={styles.spent} />
          <span className={styles.limit}>of {round(limit)}</span>
          {state !== 'running' && (
            <span className={cn(styles.state, tints[stateTint[state]])}>{stateWords[state]}</span>
          )}
        </p>
      </div>
      <div aria-hidden className={styles.track}>
        {lines.map(({ id, amount }, index) => (
          <motion.span
            key={id}
            initial={false}
            animate={{ width: `${shareOf(amount, Math.max(limit, spent)) * 100}%` }}
            transition={transition}
            style={{ backgroundColor: hueAt(index) }}
            className={styles.piece}
          />
        ))}
      </div>
      <ul aria-label="What it went to" className={styles.list}>
        {lines.map(({ id, label, note, amount }, index) => (
          <li key={id} className={styles.line}>
            <span aria-hidden style={{ backgroundColor: hueAt(index) }} className={styles.swatch} />
            <span className={styles.label}>{label}</span>
            {note && <span className={styles.note}>{note}</span>}
            <span className={styles.cost}>{money(amount)}</span>
          </li>
        ))}
      </ul>
      <motion.div
        inert={!asks}
        initial={false}
        animate={{ height: asks ? (height ?? 'auto') : 0, opacity: asks ? 1 : 0 }}
        transition={transition}
        className="overflow-clip"
      >
        <div ref={ref} className={styles.ask}>
          <div aria-live="polite">
            {asks && (
              <>
                <p className={styles.question}>Stopped at the limit of {round(limit)}.</p>
                <p className={styles.hint}>
                  {onLimitChange
                    ? 'Nothing is lost. With a higher limit it goes on where it stopped.'
                    : 'Nothing is lost. Ask an admin for a higher limit.'}
                </p>
              </>
            )}
          </div>
          <div className={styles.actions}>
            {onStop && (
              <span className={styles.stop}>
                <Action look="quiet" onClick={onStop}>
                  End here
                </Action>
              </span>
            )}
            {onLimitChange &&
              raises.map((by, index) => (
                <Action
                  key={by}
                  look={index === 0 ? 'approve' : 'outline'}
                  onClick={() => {
                    playSound('on');
                    onLimitChange(raised(limit, by));
                  }}
                >
                  Raise to {round(raised(limit, by))}
                </Action>
              ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
