import { CodeBlock } from '@/shared/ui/code-block';
import { CopyText } from './copy-text.component';
import { installGuideStyles as styles } from './install-guide.styles';
import { agentPrompts, agentSetups, agentTools } from './mcp-guide.content';

/** How to connect a coding agent, and what it can do then. */
export function McpGuide() {
  return (
    <article className={styles.root}>
      <h1 className={styles.title}>The library inside your coding agent</h1>
      <p className={styles.lead}>
        Connect it once. Then your agent finds the right component, reads how it works and adds it
        to your project.
      </p>
      <h2 className={styles.heading}>Connect your agent</h2>
      <ul className={styles.parts}>
        {agentSetups.map(({ agent, where, code }) => (
          <li key={agent}>
            <section aria-label={agent} className={styles.part}>
              <div className={styles.partHead}>
                <h3>{agent}</h3>
                <CopyText text={code} label={`Copy for ${agent}`} quiet />
              </div>
              <p className={styles.partText}>{where}</p>
              <CodeBlock label={`Setup for ${agent}`} code={code} />
            </section>
          </li>
        ))}
      </ul>
      <p className={styles.text}>
        Other agents that speak MCP use the same command. It needs Node.js 20.12 or newer.
      </p>
      <h2 className={styles.heading}>Then just ask</h2>
      <ul className={styles.prompts}>
        {agentPrompts.map((prompt) => (
          <li key={prompt} className={styles.prompt}>
            {prompt}
          </li>
        ))}
      </ul>
      <h2 className={styles.heading}>What your agent can do</h2>
      <dl className={styles.commands}>
        {agentTools.map(({ command, text }) => (
          <div key={command} className={styles.command}>
            <dt>
              <code className={styles.commandName}>{command}</code>
            </dt>
            <dd className={styles.commandText}>{text}</dd>
          </div>
        ))}
      </dl>
      <h2 className={styles.heading}>What stays on your computer</h2>
      <p className={styles.text}>
        The server runs on your computer and carries every component inside it, so it asks no
        website of ours. Only npm is asked for packages. Your agent still asks you before it changes
        files, if you set it up that way.
      </p>
      <h2 className={styles.heading}>Without MCP</h2>
      <p className={styles.text}>
        Agents that read websites can start at{' '}
        <a href="/llms.txt" className={styles.textLink}>
          llms.txt
        </a>
        . It lists every component, with a page of plain text for each.
      </p>
    </article>
  );
}
