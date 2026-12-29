import { ChevronDown, CircleAlert } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useImperativeHandle, useRef, useState } from 'react';
import { Action } from '@/registry/core/agent-action';
import { AgentStatusMark } from '@/registry/core/agent-status';
import { useContentHeight } from '@/registry/core/content-height';
import { useKeepFocus } from '@/registry/core/keep-focus';
import { instant, spring } from '@/registry/core/motion';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { PlanEditor } from './agent-plan.editor';
import { announce, countText, progressOf } from './agent-plan.logic';
import { RunningStep } from './agent-plan.row';
import { agentPlanStyles as styles } from './agent-plan.styles';
import type { AgentPlanProps } from './agent-plan.types';

/** What an agent wants to do. People change it, say yes or no, and then see how far it is. */
export function AgentPlan({
  title,
  steps,
  status,
  onStepsChange,
  onApprove,
  onReject,
  canAdd = true,
  pending = false,
  error,
  className,
  ref,
  ...props
}: AgentPlanProps) {
  const root = useRef<HTMLElement>(null);
  useImperativeHandle<HTMLElement | null, HTMLElement | null>(ref, () => root.current);
  useKeepFocus(root);
  const { ref: content, height } = useContentHeight();
  const still = useReducedMotion() ?? false;
  /** Which button waits for the answer. */
  const [pressed, setPressed] = useState<'approve' | 'reject'>('approve');
  // Unset until somebody uses it. A finished or rejected plan folds into its first line.
  const [chosen, setChosen] = useState<boolean>();

  const waiting = status === 'waiting';
  const { done, over, overall } = progressOf(status, steps);
  const open = waiting || (chosen ?? !(over || status === 'rejected'));
  const count = waiting || done === 0 ? countText(steps.length) : `${done} of ${steps.length} done`;

  return (
    <section
      {...props}
      ref={root}
      tabIndex={-1}
      aria-label={title}
      aria-busy={pending}
      className={cn(styles.root, className)}
    >
      <div className={styles.head}>
        <div className={styles.heading}>
          <p className={styles.title}>{title}</p>
          <p className={styles.count}>{count}</p>
        </div>
        <TextSwap id={overall} className="flex shrink-0">
          <AgentStatusMark status={overall} />
        </TextSwap>
        {!waiting && (
          <button
            type="button"
            aria-label="Steps"
            aria-expanded={open}
            onClick={() => setChosen(!open)}
            className={styles.toggle}
          >
            <ChevronDown aria-hidden className={cn(styles.chevron, open && styles.chevronOpen)} />
          </button>
        )}
      </div>
      <motion.div
        inert={!open}
        initial={false}
        animate={{ height: open ? (height ?? 'auto') : 0, opacity: open ? 1 : 0 }}
        transition={still ? instant : spring}
        className={styles.clip}
      >
        <div ref={content}>
          {waiting ? (
            <PlanEditor
              title={title}
              steps={steps}
              locked={pending}
              canAdd={canAdd}
              onStepsChange={onStepsChange}
            />
          ) : (
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- so the keyboard can scroll it
            <ol tabIndex={0} aria-label={`Steps of ${title}`} className={styles.list}>
              {steps.map((step, index) => (
                <RunningStep
                  key={step.id}
                  step={step}
                  place={index + 1}
                  last={index === steps.length - 1}
                />
              ))}
            </ol>
          )}
          {waiting && error && !pending && (
            <p className={styles.error}>
              <CircleAlert aria-hidden />
              <span className={styles.errorText}>{error}</span>
            </p>
          )}
          {waiting && (
            <div className={styles.actions}>
              {onReject && (
                <Action
                  look="outline"
                  busy={pending && pressed === 'reject'}
                  waits={pending}
                  onClick={() => {
                    setPressed('reject');
                    onReject();
                  }}
                >
                  Reject
                </Action>
              )}
              <Action
                look="approve"
                busy={pending && pressed === 'approve'}
                waits={pending || steps.length === 0}
                onClick={() => {
                  setPressed('approve');
                  onApprove();
                }}
              >
                Approve
              </Action>
            </div>
          )}
        </div>
      </motion.div>
      <output className="sr-only">{announce(title, status, steps, pending, error)}</output>
    </section>
  );
}
