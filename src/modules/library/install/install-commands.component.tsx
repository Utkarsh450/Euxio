import { siteConfig } from '@/shared/config/site.config';
import { commands } from './install-guide.content';
import { installGuideStyles as styles } from './install-guide.styles';
import { runners } from './install.command';
import { useManagerStore } from './install.store';

export function InstallCommands() {
  const manager = useManagerStore((state) => state.manager);
  return (
    <>
      <p className={styles.text}>
        Each one starts with{' '}
        <code className={styles.inline}>{`${runners[manager]} ${siteConfig.packageName}`}</code>.
      </p>
      <dl className={styles.commands}>
        {commands.map(({ command, text }) => (
          <div key={command} className={styles.command}>
            <dt>
              <code className={styles.commandName}>{command}</code>
            </dt>
            <dd className={styles.commandText}>{text}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
