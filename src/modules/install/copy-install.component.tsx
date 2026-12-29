import { Check, Copy } from 'lucide-react';
import { useCopy } from '@/shared/lib/use-copy';
import { installCommand } from './install.command';
import { installStyles as styles } from './install.styles';

/** Copies the one command that adds this component to a project. */
export function CopyInstall({ slug, name }: { slug: string; name: string }) {
  const command = installCommand(slug);
  const { result, copy } = useCopy();
  const Icon = result === 'copied' ? Check : Copy;

  return (
    <>
      <button
        type="button"
        aria-label={`Copy install command for ${name}`}
        title={command}
        onClick={() => void copy(command)}
        className={styles.copyInstall}
      >
        <Icon aria-hidden className="size-4" />
      </button>
      <output className={result === 'failed' ? styles.copyFailed : 'sr-only'}>
        {result === 'copied' && 'Copied'}
        {result === 'failed' && `Couldn’t copy. Run: ${command}`}
      </output>
    </>
  );
}
