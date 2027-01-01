import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { CopyText } from './copy-text.component';
import { installStyles as styles } from './install.styles';
import type { InstallOption } from './install.types';

/** The prompt the way it looks in an agent, and the fastest way to hand it over. */
export function InstallPrompt({ option, icon }: { option: InstallOption; icon: ReactNode }) {
  const { label, text, start, link } = option;
  const [before = '', command = '', after = ''] = text.split('"');
  return (
    <div className={styles.card}>
      <p className={styles.prompt}>
        {before}
        <code className={styles.chip}>{command}</code>
        {after}
      </p>
      <div className={styles.cardFoot}>
        <span className={styles.agent}>
          {icon}
          Paste it in {label}
        </span>
        {link && (
          <a href={link} className={styles.open}>
            Open in {label}
            <ArrowUpRight aria-hidden className="size-3.5" />
          </a>
        )}
        <CopyText text={text} label="Copy prompt" />
      </div>
      {start && (
        <div className={styles.start}>
          <span className="shrink-0">Or run</span>
          <code className={styles.startCode}>{start}</code>
          <CopyText text={start} label={`Copy ${label} command`} quiet />
        </div>
      )}
    </div>
  );
}
