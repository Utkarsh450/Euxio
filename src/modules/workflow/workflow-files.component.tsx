import { FileCode, Folder, FolderOpen } from 'lucide-react';
import { useSteps } from '@/shared/lib/use-steps';
import { siteConfig } from '@/shared/config/site.config';
import { filesStyles as styles } from './workflow-files.styles';

/** The command is typed, the files are created, then one of them opens. */
const durations = [2000, 1000, 4600] as const;
const [CREATED, OPENED] = [1, 2];

const codeLines = ['w-24', '', 'w-40', '', 'w-36', 'ml-4 w-32', 'ml-4 w-40', 'ml-8 w-24'];

const bar = (width: string) => <span className={`${styles.bar} ${width}`} />;
const shown = (isShown: boolean) => (isShown ? '' : undefined);

/** A project while one component is being installed. */
export function WorkflowFiles() {
  const { ref, step } = useSteps<HTMLDivElement>(durations, OPENED);
  const isOpen = step === OPENED;

  return (
    <div ref={ref} aria-hidden data-step={step} className={styles.window}>
      <div className={styles.panes}>
        <div className={styles.tree}>
          <div className={styles.top}>{bar('w-16')}</div>
          <div className={styles.rows}>
            <div className={styles.row}>
              <Folder className={styles.icon} /> {bar('w-12')}
            </div>
            <div className={styles.row}>
              <FolderOpen className={styles.icon} /> components
            </div>
            <div className={`${styles.row} pl-6`}>
              <Folder className={styles.icon} /> {bar('w-16')}
            </div>
            <div data-shown={shown(isOpen)} className={styles.fresh}>
              <div className={styles.freshInner}>
                <div className={`${styles.row} ${styles.freshRow}`}>
                  <FolderOpen className={styles.icon} /> toast
                  <span className={styles.badge}>New</span>
                </div>
                <div className={`${styles.row} pl-11`}>
                  <FileCode className={styles.icon} /> {bar('w-20')}
                </div>
                <div className={`${styles.row} pl-11`}>
                  <FileCode className={styles.icon} /> {bar('w-14')}
                </div>
              </div>
            </div>
            <div className={styles.row}>
              <Folder className={styles.icon} /> {bar('w-14')}
            </div>
          </div>
        </div>
        <div className={styles.main}>
          <div className={styles.top}>{bar('w-20')}</div>
          <div className={styles.stack}>
            <div data-shown={shown(!isOpen)} className={styles.pane}>
              <p className={styles.paneTop}>Terminal</p>
              <div className={styles.terminal}>
                {/* A new key types the command again on every round. */}
                <span
                  key={step === 0 ? 'typing' : 'typed'}
                  className={`${styles.command} ${step === 0 ? 'typed-line' : ''}`}
                >
                  <span className="text-link">npx</span> {siteConfig.packageName} add toast
                </span>
                <span className={step >= CREATED ? '' : 'invisible'}>
                  <span className="text-success">✔</span> Created files
                </span>
              </div>
            </div>
            <div data-shown={shown(isOpen)} className={styles.pane}>
              <p className={styles.paneTop}>toast-stack.component.tsx</p>
              <div className={styles.code}>
                {codeLines.map((width, index) => (
                  // oxlint-disable-next-line react/no-array-index-key -- line numbers never move
                  <div key={index} className={styles.line}>
                    {index + 1}
                    {width && bar(width)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
