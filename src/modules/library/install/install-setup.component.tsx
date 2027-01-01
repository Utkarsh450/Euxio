import type { Framework } from '@/modules/library/frameworks';
import { CodeBlock } from '@/shared/ui/code-block';
import { CopyText } from './copy-text.component';
import { setups } from './install-guide.content';
import { installGuideStyles as styles } from './install-guide.styles';
import { withManager } from './install.command';
import { useManagerStore } from './install.store';

/** Everything between an empty folder and a project that is ready. */
export function InstallSetup({ framework }: { framework: Framework }) {
  const manager = useManagerStore((state) => state.manager);
  return (
    <ul className={styles.parts}>
      {setups[framework].map(({ label, code }) => {
        const text = withManager(code, manager);
        return (
          <li key={label} className={styles.part}>
            <div className={styles.partHead}>
              {label}
              <CopyText text={text} label={`Copy: ${label}`} quiet />
            </div>
            <CodeBlock label={label} code={text} />
          </li>
        );
      })}
    </ul>
  );
}
