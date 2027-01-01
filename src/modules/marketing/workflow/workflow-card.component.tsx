import type { ReactNode } from 'react';
import { SeasonCap } from '@/modules/marketing/seasons';
import { workflowStyles as styles } from './workflow.styles';

interface WorkflowCardProps {
  title: string;
  text: string;
  /** In winter, snow settles on this card. */
  snow?: boolean;
  children: ReactNode;
}

/** A picture or a small tool, with one title and one sentence under it. */
export function WorkflowCard({ title, text, snow = false, children }: WorkflowCardProps) {
  return (
    <li className={styles.card}>
      {snow && <SeasonCap />}
      <div className={styles.figure}>{children}</div>
      <div className={styles.caption}>
        <h3 className={styles.cardTitle}>{title}</h3>
        <p className={styles.cardText}>{text}</p>
      </div>
    </li>
  );
}
