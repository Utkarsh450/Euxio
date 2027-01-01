import { RotateCw } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AgentFace,
  AgentStatusIcon,
  statusWords,
  type AgentIdentity,
} from '@/registry/core/agent-status';
import { cn } from '@/registry/core/utils';
import { useTurns } from './agent-task.hook';
import { laneX } from './agent-task.logic';
import { agentTaskStyles as styles } from './agent-task.styles';
import type { Subtask } from './agent-task.types';

const none: readonly string[] = [];

/** What the agent does right now. Screen readers hear the name of the subtask instead. */
function Activity({ lines }: { lines: readonly string[] }) {
  const still = useReducedMotion() ?? false;
  const line = useTurns(lines, 2200);
  return (
    <AnimatePresence initial={false} mode="popLayout">
      <motion.span
        key={line}
        initial={{ opacity: 0, y: still ? 0 : 8, filter: 'blur(4px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: still ? 0 : -8, filter: 'blur(4px)' }}
        className="block truncate"
      >
        {line}
      </motion.span>
    </AnimatePresence>
  );
}

interface TaskRowProps {
  subtask: Subtask;
  lane: number;
  color: string;
  agent: AgentIdentity | undefined;
  onRetry: ((id: string) => void) | undefined;
}

export function TaskRow({ subtask, lane, color, agent, onRetry }: TaskRowProps) {
  const { id, label, status, activity = none, retry, retries = 1, error } = subtask;
  const lines = status === 'running' ? activity : none;
  const text = status === 'failed' && error ? `${label}: ${error}` : label;
  return (
    <li className={styles.row}>
      <motion.span
        aria-hidden
        data-dot={status}
        initial={false}
        animate={{ x: laneX(lane), scale: status === 'done' ? [1.5, 1] : 1 }}
        style={{ color }}
        className={cn(
          styles.dot,
          (status === 'running' || status === 'done') && styles.dotFull,
          status === 'failed' && styles.dotFailed,
        )}
      >
        {status === 'running' && <span className={styles.spinner} />}
        {status === 'failed' && <AgentStatusIcon status="failed" className={styles.failedIcon} />}
      </motion.span>
      <span title={text} className={cn(styles.words, status !== 'done' && styles[status])}>
        <span className={lines.length > 0 ? 'sr-only' : undefined}>{text}</span>
        {lines.length > 0 && (
          <span aria-hidden>
            <Activity lines={lines} />
          </span>
        )}
      </span>
      <span className="sr-only">{`, ${statusWords[status]}${agent ? `, ${agent.name}` : ''}`}</span>
      {retry && (
        <span title={retry} className={styles.retry}>
          <motion.span
            aria-hidden
            initial={{ rotate: -360, scale: 0.4 }}
            animate={{ rotate: retries * 360, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <RotateCw className="size-3.5" />
          </motion.span>
          {retries > 1 && <span aria-hidden>{retries}</span>}
          <span className="sr-only">
            {`, tried again ${retries === 1 ? 'once' : `${retries} times`}: ${retry}`}
          </span>
        </span>
      )}
      {status === 'failed' && onRetry && (
        <button
          type="button"
          aria-label={`Retry ${label}`}
          onClick={() => onRetry(id)}
          className={styles.again}
        >
          Retry
        </button>
      )}
      {agent && <AgentFace agent={agent} />}
    </li>
  );
}
