import { CircleAlert, ShieldAlert } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useImperativeHandle, useState } from 'react';
import { Code } from '@/registry/core/code';
import { useContentHeight } from '@/registry/core/content-height';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { Decide } from './agent-approval.actions';
import { ApprovalForm } from './agent-approval.form';
import { Head } from './agent-approval.head';
import { useApprovalStep } from './agent-approval.hook';
import { announce } from './agent-approval.logic';
import { agentApprovalStyles as styles } from './agent-approval.styles';
import type { AgentApprovalProps, ApprovalStatus } from './agent-approval.types';

/** More lines than this do not fit, and people have to know that there is more. */
const LINES_IN_SIGHT = 8;

/** An agent stops and asks. It says what it will do, to what, and what happens then. */
export function AgentApproval({
  title,
  target,
  effect,
  status,
  icon,
  command,
  danger = false,
  agent,
  expiresIn,
  pending,
  error,
  note,
  onApprove,
  onReject,
  onEdit,
  className,
  ref,
  ...props
}: AgentApprovalProps) {
  const waiting = status === 'waiting';
  const { root, step, setStep } = useApprovalStep(waiting);
  const { ref: content, height } = useContentHeight();
  const still = useReducedMotion() ?? false;
  useImperativeHandle<HTMLElement | null, HTMLElement | null>(ref, () => root.current);
  const lines = command?.split('\n').length ?? 0;
  // Opened again after the decision. It belongs to that decision only.
  const [reopened, setReopened] = useState<ApprovalStatus>();
  const open = waiting || reopened === status;

  return (
    <section
      {...props}
      ref={root}
      tabIndex={-1}
      aria-label={title}
      aria-busy={pending !== undefined}
      className={cn(styles.root, className)}
    >
      <Head
        title={title}
        status={status}
        agent={agent}
        expiresIn={expiresIn}
        note={note}
        open={open}
        onToggle={() => setReopened(open ? undefined : status)}
      />
      <motion.div
        inert={!open}
        initial={false}
        animate={{ height: open ? (height ?? 'auto') : 0, opacity: open ? 1 : 0 }}
        transition={still ? instant : spring}
        className={styles.clip}
      >
        <div ref={content}>
          <div className={styles.request}>
            {icon && (
              <span aria-hidden className={styles.tile}>
                {icon}
              </span>
            )}
            <div className={styles.heading}>
              <p className={styles.title}>{title}</p>
              <p className={styles.target}>
                <span className="sr-only">Target: </span>
                {target}
              </p>
              {danger && (
                <p className={styles.risky}>
                  <ShieldAlert aria-hidden />
                  Risky
                </p>
              )}
            </div>
          </div>
          <div className={styles.effect}>{effect}</div>
          {command !== undefined && step !== 'edit' && (
            <div className={styles.command}>
              <Code className={styles.code}>{command}</Code>
              {lines > LINES_IN_SIGHT && (
                <p className={styles.lines}>{`${lines} lines. Scroll to read all of them.`}</p>
              )}
            </div>
          )}
          {step === 'edit' && (
            <ApprovalForm
              code
              required
              label="Command"
              start={command ?? ''}
              submit="Save"
              onCancel={() => setStep('decide')}
              onSubmit={(text) => {
                setStep('decide');
                if (text !== command) onEdit?.(text);
              }}
            />
          )}
          {waiting && step === 'decide' && error && !pending && (
            <p className={styles.error}>
              <CircleAlert aria-hidden />
              <span className={styles.errorText}>{error}</span>
            </p>
          )}
          {waiting && step === 'reject' && (
            <ApprovalForm
              label="What should it do instead?"
              placeholder="What should it do instead? (optional)"
              submit="Reject"
              onCancel={() => setStep('decide')}
              onSubmit={(text) => {
                setStep('decide');
                onReject(text.trim() || undefined);
              }}
            />
          )}
          {waiting && step === 'decide' && (
            <Decide
              pending={pending}
              onApprove={onApprove}
              onReject={() => setStep('reject')}
              onEdit={command !== undefined && onEdit ? () => setStep('edit') : undefined}
            />
          )}
        </div>
      </motion.div>
      <output className="sr-only">
        {announce({ title, status, danger, agent, expiresIn, pending, error })}
      </output>
    </section>
  );
}
