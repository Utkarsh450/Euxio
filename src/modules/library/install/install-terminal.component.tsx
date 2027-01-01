import { CopyText } from './copy-text.component';
import { withManager } from './install.command';
import { installStyles as styles } from './install.styles';
import { useManagerStore } from './install.store';
import { ManagerChoice } from './manager-choice.component';

/** The command, for the package manager you use. */
export function InstallTerminal({ command }: { command: string }) {
  const manager = useManagerStore((state) => state.manager);
  const text = withManager(command, manager);
  const [, runner = '', tool = '', address = ''] = /^(.*?)( \S+ add )(\S+)$/.exec(text) ?? [];
  return (
    <div className={styles.card}>
      <div className={styles.cardHead}>
        <ManagerChoice />
        <CopyText text={text} label="Copy command" />
      </div>
      <p className={styles.command}>
        <span className={styles.runner}>{runner}</span>
        {tool}
        <span className={styles.address}>{address}</span>
      </p>
    </div>
  );
}
