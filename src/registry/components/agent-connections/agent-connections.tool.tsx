import { motion } from 'motion/react';
import { useId } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { agentConnectionsStyles as styles } from './agent-connections.styles';
import type { ConnectionTool, ToolAccess } from './agent-connections.types';
import { accesses } from './agent-connections.words';

interface ToolProps {
  tool: ConnectionTool;
  still: boolean;
  onChange: (access: ToolAccess) => void;
}

/** One tool, and what the agent may do with it. */
export function Tool({ tool, still, onChange }: ToolProps) {
  const id = useId();
  return (
    <li className={styles.tool}>
      <span className={styles.toolWords}>
        <span className={styles.toolName}>{tool.name}</span>
        {tool.about && <span className={styles.about}>{tool.about}</span>}
      </span>
      <fieldset className={styles.choices}>
        <legend className="sr-only">Use of {tool.name}</legend>
        {accesses.map(({ value, label }) => (
          <label key={value} className={styles.choice}>
            <input
              type="radio"
              name={id}
              checked={tool.access === value}
              onChange={() => onChange(value)}
              className="sr-only"
            />
            {tool.access === value && (
              <motion.span
                layoutId={id}
                transition={still ? instant : spring}
                className={styles.chosen}
              />
            )}
            <span className="relative">{label}</span>
          </label>
        ))}
      </fieldset>
    </li>
  );
}
