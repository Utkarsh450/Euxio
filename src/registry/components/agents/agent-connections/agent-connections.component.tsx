import { ChevronDown, Plus, RotateCw } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';
import { Action } from '@/registry/core/agent-action';
import { instant, spring } from '@/registry/core/motion';
import { PixelMark } from '@/registry/core/pixel-mark';
import { playSound } from '@/registry/core/sound';
import { cn } from '@/registry/core/utils';
import { agentConnectionsStyles as styles } from './agent-connections.styles';
import { Tool } from './agent-connections.tool';
import type { AgentConnectionsProps } from './agent-connections.types';
import { activityOf, statusText } from './agent-connections.words';

/** What an agent can reach. A server can be switched off, and each of its tools can be held back. */
export function AgentConnections({
  title = 'Connections',
  connections,
  onToggle,
  onRetry,
  onAccessChange,
  onAdd,
  className,
  ...props
}: AgentConnectionsProps) {
  const id = useId();
  const still = useReducedMotion() ?? false;
  const [opened, setOpened] = useState<string | null>(null);
  const on = connections.filter(({ status }) => status === 'on').length;

  return (
    <section {...props} aria-labelledby={id} className={cn(styles.root, className)}>
      <div className={styles.head}>
        <div className="min-w-0">
          <p id={id} className={styles.title}>
            {title}
          </p>
          <p className={styles.count}>{`${on} of ${connections.length} on`}</p>
        </div>
        {onAdd && (
          <Action look="outline" onClick={onAdd}>
            <Plus aria-hidden />
            Add server
          </Action>
        )}
      </div>
      {connections.length === 0 && (
        <p className={styles.empty}>
          Without a server the agent can only talk. Add one to let it act.
        </p>
      )}
      <ul>
        {connections.map((connection) => {
          const { id: server, name, address, icon, status, tools } = connection;
          const canOpen = status === 'on' && tools.length > 0;
          const isOpen = canOpen && opened === server;
          const flag = isOpen ? '' : undefined;
          return (
            <li key={server} data-open={flag} className={styles.server}>
              <div className={styles.row}>
                <span
                  aria-hidden
                  data-off={status === 'off' ? '' : undefined}
                  className={styles.icon}
                >
                  {icon}
                </span>
                <button
                  type="button"
                  disabled={!canOpen}
                  title={address}
                  aria-expanded={canOpen ? isOpen : undefined}
                  aria-controls={canOpen ? `${id}-${server}` : undefined}
                  onClick={() => setOpened(isOpen ? null : server)}
                  className={styles.open}
                >
                  <span className="min-w-0">
                    <span className={styles.name}>{name}</span>{' '}
                    <span className={cn(styles.state, status === 'failed' && styles.failed)}>
                      <PixelMark activity={activityOf[status]} className="size-3.5" />
                      <span className="text-pretty">{statusText(connection)}</span>
                    </span>
                  </span>
                  {canOpen && <ChevronDown aria-hidden data-open={flag} className={styles.arrow} />}
                </button>
                {status === 'failed' && onRetry && (
                  <Action look="outline" label={`Retry ${name}`} onClick={() => onRetry(server)}>
                    <RotateCw aria-hidden />
                    <span className="@max-md:hidden">Retry</span>
                  </Action>
                )}
                <input
                  type="checkbox"
                  role="switch"
                  aria-label={name}
                  aria-checked={status !== 'off'}
                  checked={status !== 'off'}
                  onChange={(event) => {
                    playSound(event.target.checked ? 'on' : 'off');
                    onToggle(server, event.target.checked);
                  }}
                  className={styles.switch}
                />
              </div>
              <motion.div
                id={`${id}-${server}`}
                inert={!isOpen}
                initial={false}
                animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
                transition={still ? instant : spring}
                className="overflow-hidden"
              >
                <ul aria-label={`Tools of ${name}`} className={styles.tools}>
                  {tools.map((tool) => (
                    <Tool
                      key={tool.id}
                      tool={tool}
                      still={still}
                      onChange={(access) => onAccessChange(server, tool.id, access)}
                    />
                  ))}
                </ul>
              </motion.div>
            </li>
          );
        })}
      </ul>
      <output className="sr-only">
        {connections
          .filter(({ status }) => status === 'connecting' || status === 'failed')
          .map((connection) => `${connection.name}: ${statusText(connection)}`)
          .join('. ')}
      </output>
    </section>
  );
}
