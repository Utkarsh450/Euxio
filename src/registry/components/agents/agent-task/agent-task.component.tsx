import { Hexagon } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { useId, useRef, type KeyboardEvent } from 'react';
import { useContentHeight } from '@/registry/core/content-height';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { TaskFacts } from './agent-task.facts';
import { useOpen } from '@/registry/core/open-state';
import { announce, lanesOf, percentOf } from './agent-task.logic';
import { TaskMenu } from './agent-task.menu';
import { TaskRail } from './agent-task.rail';
import { TaskRow } from './agent-task.row';
import { agentTaskStyles as styles } from './agent-task.styles';
import type { AgentTaskProps } from './agent-task.types';

/** A task that agents work on: two lines, or every subtask on a line that branches. */
export function AgentTask({
  title,
  subtasks,
  agents,
  priority,
  runtime,
  icon = <Hexagon aria-hidden className="fill-current/30" />,
  color = '#4d7cdc',
  actions,
  onRetry,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onKeyDown,
  className,
  ...props
}: AgentTaskProps) {
  const id = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useOpen(openProp, defaultOpen, onOpenChange);
  const { ref, height } = useContentHeight();
  const still = useReducedMotion() ?? false;
  const percent = percentOf(subtasks);
  const lanes = lanesOf(subtasks);

  function fold(event: KeyboardEvent<HTMLElement>) {
    onKeyDown?.(event);
    if (event.key !== 'Escape' || !open || event.defaultPrevented) return;
    // The menu closes first.
    if (event.target instanceof Element && event.target.closest('[role=menu]')) return;
    setOpen(false);
    toggle.current?.focus();
  }

  return (
    <MotionConfig transition={still ? instant : spring}>
      <LayoutGroup id={id}>
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Escape from the buttons inside */}
        <section
          {...props}
          aria-label={title}
          aria-busy={subtasks.some(({ status }) => status === 'running')}
          onKeyDown={fold}
          className={cn(styles.root, className)}
        >
          <div className={cn(styles.header, open && styles.headerOpen)}>
            <span style={{ color }} className={styles.tile}>
              {icon}
            </span>
            <button
              ref={toggle}
              type="button"
              aria-label={`${title}, ${percent}% done`}
              aria-expanded={open}
              aria-controls={`${id}-body`}
              onClick={() => setOpen(!open)}
              className={styles.toggle}
            >
              {title}
            </button>
            <span aria-hidden className={styles.bar}>
              <motion.span
                data-fill=""
                initial={false}
                animate={{ clipPath: `inset(0 ${100 - percent}% 0 0 round 99px)` }}
                className={styles.fill}
              />
            </span>
            <span aria-hidden className={styles.percent}>{`${percent}%`}</span>
            {actions && actions.length > 0 && <TaskMenu title={title} actions={actions} />}
          </div>
          <motion.div
            id={`${id}-body`}
            data-body=""
            initial={false}
            animate={{ height: height ?? 'auto' }}
            className={styles.clip}
          >
            <div ref={ref} className={styles.body}>
              <AnimatePresence initial={false} mode="popLayout">
                {open && (
                  <motion.div
                    key="subtasks"
                    initial={{ opacity: 0, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, transition: { duration: still ? 0 : 0.12 } }}
                    className={styles.subtasks}
                  >
                    <TaskRail lanes={lanes} color={color} />
                    <ol aria-label="Subtasks">
                      {subtasks.map((subtask, index) => (
                        <TaskRow
                          key={subtask.id}
                          subtask={subtask}
                          lane={lanes[index] ?? 0}
                          color={color}
                          agent={agents.find((agent) => agent.id === subtask.agent)}
                          onRetry={onRetry}
                        />
                      ))}
                    </ol>
                  </motion.div>
                )}
              </AnimatePresence>
              <TaskFacts open={open} priority={priority} runtime={runtime} agents={agents} />
            </div>
          </motion.div>
          <output className="sr-only">{announce(subtasks)}</output>
        </section>
      </LayoutGroup>
    </MotionConfig>
  );
}
