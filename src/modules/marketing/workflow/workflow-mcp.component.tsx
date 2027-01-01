import { ArrowRight, BookOpen, FolderPlus, Search } from 'lucide-react';
import { Link } from 'react-router';
import { SeasonCap } from '@/modules/marketing/seasons';
import { WorkflowAgents } from './workflow-agents.component';
import { workflowStyles as styles } from './workflow.styles';

const abilities = [
  { Icon: Search, text: 'Search the library' },
  { Icon: BookOpen, text: 'Read how a component works' },
  { Icon: FolderPlus, text: 'Add it to your project' },
] as const;

/** The wide card: what coding agents can do with our MCP server. */
export function WorkflowMcp() {
  return (
    <li className={`${styles.card} ${styles.mcp}`}>
      <SeasonCap />
      <div className={styles.mcpText}>
        <h3 className={styles.mcpTitle}>Works with your coding agent</h3>
        <p className={styles.mcpLead}>
          Connect Claude Code, Cursor, Codex or Copilot once. Then ask for what you need, and the
          agent does the rest.
        </p>
        <ul className={styles.abilities}>
          {abilities.map(({ Icon, text }) => (
            <li key={text} className={styles.ability}>
              <Icon aria-hidden className={styles.abilityIcon} />
              {text}
            </li>
          ))}
        </ul>
        <Link to="/mcp" className={styles.mcpLink}>
          Connect your agent
          <ArrowRight aria-hidden className={styles.arrow} />
        </Link>
      </div>
      <div className={styles.mcpFigure}>
        <WorkflowAgents />
      </div>
    </li>
  );
}
