import { motion } from 'motion/react';
import { useImperativeHandle, useRef } from 'react';
import { useKeepFocus } from '@/registry/core/keep-focus';
import { cn } from '@/registry/core/utils';
import { useOrder, useRows } from './agent-fleet.hook';
import { announce, summary } from './agent-fleet.logic';
import { AgentRow } from './agent-fleet.row';
import { agentFleetStyles as styles } from './agent-fleet.styles';
import type { AgentFleetProps } from './agent-fleet.types';

/** Many agents at once. Those that need a person come first. */
export function AgentFleet({
  label,
  agents,
  selected,
  onSelect,
  onStop,
  onRetry,
  empty = 'No agents yet.',
  className,
  ref,
  ...props
}: AgentFleetProps) {
  const root = useRef<HTMLElement>(null);
  useImperativeHandle<HTMLElement | null, HTMLElement | null>(ref, () => root.current);
  useKeepFocus(root);
  const area = useRef<HTMLDivElement>(null);
  const { ordered, pointerProps, focusProps } = useOrder(area, agents);
  const { active, setActive, onKeyDown } = useRows(ordered, selected);
  const order = ordered.map(({ id }) => id).join('\n');
  const news = announce(agents);

  return (
    <section
      {...props}
      ref={root}
      tabIndex={-1}
      aria-label={label}
      className={cn(styles.root, className)}
      {...focusProps}
    >
      <div className={styles.head}>
        <p className={styles.label}>{label}</p>
        {agents.length > 0 && <p className={styles.summary}>{summary(agents)}</p>}
      </div>
      <div ref={area} {...pointerProps}>
        {agents.length === 0 ? (
          <div className={styles.empty}>{empty}</div>
        ) : (
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the arrow keys move between the buttons inside
          <motion.ul
            layoutScroll
            aria-label={`Agents of ${label}`}
            // Without buttons, the keyboard still has to scroll it.
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- see above
            tabIndex={onSelect ? undefined : 0}
            onKeyDown={onKeyDown}
            className={styles.list}
          >
            {ordered.map((agent) => (
              <AgentRow
                key={agent.id}
                agent={agent}
                selected={agent.id === selected}
                active={agent.id === active}
                onActive={setActive}
                order={order}
                onSelect={onSelect}
                onStop={onStop}
                onRetry={onRetry}
              />
            ))}
          </motion.ul>
        )}
      </div>
      <output className="sr-only">{news.waiting}</output>
      <output className="sr-only">{news.failed}</output>
      <output className="sr-only">{news.done}</output>
    </section>
  );
}
