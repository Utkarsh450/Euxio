import { Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { AgentFace, type AgentIdentity } from '@/registry/core/agent-status';
import { cn } from '@/registry/core/utils';
import { runtimeText } from '@/registry/core/runtime-text';
import { agentTaskStyles as styles } from './agent-task.styles';
import type { TaskPriority } from './agent-task.types';

const levels = {
  low: { label: 'Low', bars: 1, color: '#8e8e93' },
  medium: { label: 'Medium', bars: 2, color: '#4d7cdc' },
  high: { label: 'High', bars: 3, color: '#ff9f0a' },
  urgent: { label: 'Urgent', bars: 4, color: '#ff453a' },
} as const;

function Signal({ priority }: { priority: TaskPriority }) {
  const { bars, color } = levels[priority];
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill={color} className={styles.factIcon}>
      {[0, 1, 2, 3].map((bar) => (
        <rect
          key={bar}
          x={1 + bar * 3.75}
          y={10 - bar * 3}
          width={2.75}
          height={5 + bar * 3}
          rx={1}
          opacity={bar < bars ? 1 : 0.25}
        />
      ))}
    </svg>
  );
}

interface TaskFactsProps {
  open: boolean;
  priority: TaskPriority | undefined;
  runtime: number | undefined;
  agents: readonly AgentIdentity[];
}

/** The same pieces in two places. Each one flies from the first to the second. */
export function TaskFacts({ open, priority, runtime, agents }: TaskFactsProps) {
  // Only opening and folding move them, not other changes on the page.
  const move = { layout: 'position', layoutDependency: open } as const;
  const facts = [
    priority && {
      name: 'Priority',
      icon: <Signal priority={priority} />,
      text: levels[priority].label,
    },
    runtime !== undefined && {
      name: 'Runtime',
      icon: <Clock aria-hidden className={cn(styles.factIcon, 'text-[#4d7cdc]')} />,
      text: runtimeText(runtime),
    },
  ].filter((fact) => !!fact);

  const pieces = facts.map(({ name, icon, text }) => (
    <div key={name} className={open ? styles.factRow : undefined}>
      <dt className={open ? styles.factName : 'sr-only'}>{name}</dt>
      <motion.dd {...move} layoutId={name} className={styles.fact}>
        {icon}
        <span className="tabular-nums">{text}</span>
      </motion.dd>
    </div>
  ));

  if (!open) {
    return (
      <div className={styles.facts}>
        <dl className="contents">{pieces}</dl>
        <ul aria-label="Agents" className={styles.stack}>
          {agents.map((agent) => (
            <motion.li key={agent.id} {...move} layoutId={`agent-${agent.id}`}>
              <AgentFace agent={agent} className={styles.stacked} />
              <span className="sr-only">{agent.name}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <>
      <dl className={styles.factRows}>{pieces}</dl>
      <ul aria-label="Agents" className={styles.chips}>
        {agents.map((agent) => (
          <motion.li
            key={agent.id}
            {...move}
            layoutId={`agent-${agent.id}`}
            className={styles.chip}
          >
            <AgentFace agent={agent} />
            {agent.name}
          </motion.li>
        ))}
      </ul>
    </>
  );
}
