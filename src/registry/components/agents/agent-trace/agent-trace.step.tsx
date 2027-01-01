import { ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useId } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { AgentStatusIcon } from '@/registry/core/agent-status';
import { cn } from '@/registry/core/utils';
import { agentTraceStyles as styles } from './agent-trace.styles';
import type { AgentStep } from './agent-trace.types';

interface TraceStepProps {
  step: AgentStep;
  open: boolean;
  isLast: boolean;
  still: boolean;
  onOpenChange: (open: boolean) => void;
}

const folded = { height: 0, opacity: 0 };
const unfolded = { height: 'auto', opacity: 1 };

export function TraceStep({ step, open, isLast, still, onOpenChange }: TraceStepProps) {
  const id = useId();
  const { label, status, icon, note, detail } = step;
  const color = status === 'failed' ? 'var(--destructive)' : (step.color ?? 'var(--primary)');
  const tint = (amount: number) => `color-mix(in oklab, ${color} ${amount}%, transparent)`;
  const transition = still ? instant : spring;
  const line = (
    <>
      <span aria-hidden style={{ color, backgroundColor: tint(16) }} className={styles.tile}>
        {icon}
      </span>
      <span className={cn(styles.label, status === 'failed' && styles.failed)}>{label}</span>
      {status !== 'done' && <AgentStatusIcon status={status} />}
      {note && <span className={styles.note}>{note}</span>}
      {detail && <ChevronRight aria-hidden className={cn(styles.chevron, !note && 'ml-auto')} />}
    </>
  );

  return (
    <motion.li
      initial={folded}
      animate={unfolded}
      exit={folded}
      transition={transition}
      className={styles.row}
    >
      <motion.span
        aria-hidden
        initial={false}
        animate={{ scaleY: isLast ? 0 : 1 }}
        transition={transition}
        style={{ backgroundColor: tint(35) }}
        className={styles.rail}
      />
      {detail ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => onOpenChange(!open)}
          className={cn(styles.line, styles.openable)}
        >
          {line}
        </button>
      ) : (
        <div className={styles.line}>{line}</div>
      )}
      <div id={id}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={folded}
              animate={unfolded}
              exit={folded}
              transition={transition}
              className={styles.detail}
            >
              <div className={styles.body}>{detail}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  );
}
