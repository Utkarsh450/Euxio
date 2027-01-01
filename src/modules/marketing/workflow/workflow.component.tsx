import { SketchHeadline } from '@/modules/marketing/sketch-headline';
import { WorkflowCard } from './workflow-card.component';
import { WorkflowChange } from './workflow-change.component';
import { WorkflowFiles } from './workflow-files.component';
import { WorkflowMcp } from './workflow-mcp.component';
import { workflowStyles as styles } from './workflow.styles';

export function Workflow() {
  return (
    <section id="workflow" aria-labelledby="workflow-title" className={styles.root}>
      <SketchHeadline
        id="workflow-title"
        lines={[
          ['Your ', { mark: 'ring', word: 'agent' }, ' ', { mark: 'arrow', word: 'adds it.' }],
          ['You ', { mark: 'line', word: 'change it.' }],
        ]}
        text="Use the tools you already have. What arrives is ordinary code in your own folders."
      />
      <ul className={styles.grid}>
        <WorkflowCard
          title="One command, your files"
          text="Install with one command. Each component gets its own folder."
          snow
        >
          <WorkflowFiles />
        </WorkflowCard>
        <WorkflowCard
          title="Yours to change"
          text="Plain React and CSS variables. Change a radius or a color, keep the rest."
        >
          <WorkflowChange />
        </WorkflowCard>
        <WorkflowMcp />
      </ul>
    </section>
  );
}
