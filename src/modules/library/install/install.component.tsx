import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { SeasonCap } from '@/modules/marketing/seasons';
import { InstallCommand } from './install-command.component';
import { InstallPreview } from './install-preview.component';
import { featured } from './install.content';
import { installCommand } from './install.command';
import { installOptions } from './install.options';
import { installStyles as styles } from './install.styles';

export function Install() {
  const command = installCommand(featured.slug);
  return (
    <section id="install" aria-labelledby="install-title" className={styles.root}>
      <div className="min-w-0">
        <h2 id="install-title" className={styles.title}>
          Add it once.
          <br />
          Own it for good.
        </h2>
        <p className={styles.lead}>
          Use your terminal, or give your coding agent a prompt. The source lands in your project,
          so you can change anything.
        </p>
        <InstallCommand options={installOptions(command, featured)} className="mt-8">
          <SeasonCap />
        </InstallCommand>
        <div className={styles.foot}>
          <p className={styles.note}>
            Works with React, Vue, Svelte, Angular and plain JavaScript.
          </p>
          <Link to="/components" className={styles.link}>
            See all <span className="sr-only">components</span>
            <ArrowRight aria-hidden className={styles.arrow} />
          </Link>
        </div>
      </div>
      <InstallPreview />
    </section>
  );
}
