import { ChevronDown, CircleAlert, CircleCheck, RotateCw, Wrench } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useId, useRef } from 'react';
import { AgentStatusMark } from '@/registry/core/agent-status';
import { useContentHeight } from '@/registry/core/content-height';
import { instant, spring } from '@/registry/core/motion';
import { useOpen } from '@/registry/core/open-state';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { announce, durationText } from './agent-tool-call.logic';
import { Input, Output } from './agent-tool-call.parts';
import { agentToolCallStyles as styles } from './agent-tool-call.styles';
import type { AgentToolCallProps } from './agent-tool-call.types';

interface ToolCallCardProps extends AgentToolCallProps {
  /** In a group, the group speaks for all of them. */
  silent?: boolean;
}

/** Closed it is a line, open it shows what went in and what came out. */
export function ToolCallCard({
  name,
  status,
  summary,
  icon,
  input,
  output,
  error,
  duration,
  attempt = 1,
  onRetry,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  silent = false,
  className,
  ...props
}: ToolCallCardProps) {
  const [chosen, setOpen] = useOpen(openProp, defaultOpen, onOpenChange);
  const { ref: content, height } = useContentHeight();
  const still = useReducedMotion() ?? false;
  const sheet = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const hasMore = input !== undefined || output !== undefined;
  const open = hasMore && chosen;
  const line = open ? styles.full : styles.short;

  const head = (
    <>
      <span aria-hidden className={styles.tile}>
        {icon ?? <Wrench />}
      </span>
      <span className={styles.words}>
        <span className={cn(styles.name, line)}>{name}</span>
        {summary && <span className={cn(styles.summary, line)}>{summary}</span>}
      </span>
      <span className={cn(styles.facts, open && styles.factsOpen)}>
        {attempt > 1 && <span className={styles.attempt}>Try {attempt}</span>}
        {duration !== undefined && status !== 'queued' && <span>{durationText(duration)}</span>}
        <TextSwap id={status} className="flex">
          {status === 'done' ? (
            <span className={styles.done}>
              <CircleCheck aria-hidden />
              <span className="sr-only">Done</span>
            </span>
          ) : (
            <AgentStatusMark status={status} />
          )}
        </TextSwap>
      </span>
    </>
  );

  return (
    <section
      {...props}
      aria-label={props['aria-label'] ?? name}
      aria-busy={status === 'running'}
      className={cn(styles.root, className)}
    >
      {hasMore ? (
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-controls={sheet}
          onClick={() => setOpen(!open)}
          className={cn(styles.head, styles.toggle, open && styles.headOpen)}
        >
          {head}
          <ChevronDown aria-hidden className={cn(styles.chevron, open && styles.chevronOpen)} />
        </button>
      ) : (
        <div className={styles.head}>{head}</div>
      )}
      {status === 'failed' && (error || onRetry) && (
        <div className={styles.error}>
          <CircleAlert aria-hidden />
          <p className={styles.errorText}>{error ?? 'It did not work.'}</p>
          {onRetry && (
            <button
              type="button"
              onClick={() => {
                // This button goes away with the failure. The focus stays with the call.
                toggle.current?.focus({ preventScroll: true });
                onRetry();
              }}
              className={styles.retry}
            >
              <RotateCw aria-hidden />
              Retry <span className="sr-only">{name}</span>
            </button>
          )}
        </div>
      )}
      {hasMore && (
        <motion.div
          id={sheet}
          inert={!open}
          initial={false}
          animate={{ height: open ? (height ?? 'auto') : 0, opacity: open ? 1 : 0 }}
          transition={still ? instant : spring}
          className={styles.clip}
        >
          <div ref={content}>
            {input !== undefined && <Input value={input} />}
            <Output value={output} status={status} />
          </div>
        </motion.div>
      )}
      {!silent && <output className="sr-only">{announce({ name, status, error })}</output>}
    </section>
  );
}
