import { RotateCw, Square } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { AgentFace, AgentStatusMark } from '@/registry/core/agent-status';
import { instant, spring } from '@/registry/core/motion';
import { runtimeText } from '@/registry/core/runtime-text';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { lineOf } from './agent-fleet.logic';
import { agentFleetStyles as styles } from './agent-fleet.styles';
import type { AgentFleetProps, FleetAgent } from './agent-fleet.types';

interface AgentRowProps extends Pick<AgentFleetProps, 'onSelect' | 'onStop' | 'onRetry'> {
  agent: FleetAgent;
  selected: boolean;
  /** Tab stops here. */
  active: boolean;
  onActive: (id: string) => void;
  /** Changes when rows change places. Only then are they measured. */
  order: string;
}

export function AgentRow({
  agent,
  selected,
  active,
  onActive,
  order,
  onSelect,
  onStop,
  onRetry,
}: AgentRowProps) {
  const still = useReducedMotion() ?? false;
  const { id, name, status } = agent;
  const retries = status === 'failed' || status === 'stopped';
  const act = retries ? onRetry : status === 'done' ? undefined : onStop;

  return (
    <motion.li
      layout={still ? false : 'position'}
      layoutDependency={order}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={still ? instant : spring}
      onFocus={() => onActive(id)}
      className={cn(styles.row, onSelect && styles.rowPicks, selected && styles.rowSelected)}
    >
      {onSelect ? (
        <button
          type="button"
          data-pick
          aria-current={selected}
          tabIndex={active ? 0 : -1}
          onClick={() => onSelect(id)}
          className={cn(styles.main, styles.pick)}
        >
          <Words agent={agent} />
        </button>
      ) : (
        <div className={styles.main}>
          <Words agent={agent} />
        </div>
      )}
      {(onStop ?? onRetry) && (
        <div className={styles.tools}>
          {act && (
            <button
              type="button"
              aria-label={`${retries ? 'Retry' : 'Stop'} ${name}`}
              tabIndex={active || !onSelect ? 0 : -1}
              onClick={(event) => {
                // Stop turns into Retry. The second click of a double click is not meant for it.
                if (event.detail < 2) act(id);
              }}
              className={styles.tool}
            >
              {retries ? (
                <RotateCw aria-hidden />
              ) : (
                <Square aria-hidden className="size-2.5! fill-current" />
              )}
            </button>
          )}
        </div>
      )}
    </motion.li>
  );
}

function Words({ agent }: { agent: FleetAgent }) {
  const { name, status, progress, runtime } = agent;
  const line = lineOf(agent);
  const share = Math.min(1, Math.max(0, progress ?? 0));
  return (
    <>
      <AgentFace agent={agent} className={styles.face} />
      <span className={styles.words}>
        <span className={styles.top}>
          <span title={name} className={styles.name}>
            {name}{' '}
          </span>
          <TextSwap id={status} className="flex shrink-0">
            <AgentStatusMark status={status} />
          </TextSwap>
        </span>{' '}
        <span className={styles.bottom}>
          <span title={line} className={status === 'waiting' ? styles.need : styles.line}>
            {line}{' '}
          </span>
          {runtime !== undefined && <span className={styles.time}>{runtimeText(runtime)}</span>}
        </span>
        {status === 'running' && progress !== undefined && (
          <>
            <span className="sr-only"> {Math.round(share * 100)}%</span>
            <span aria-hidden className={styles.track}>
              <span className={styles.bar} style={{ transform: `scaleX(${share})` }} />
            </span>
          </>
        )}
      </span>
    </>
  );
}
