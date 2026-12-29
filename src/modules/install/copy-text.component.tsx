import { Check, Copy, X } from 'lucide-react';
import { useCopy } from '@/shared/lib/use-copy';
import { installStyles as styles } from './install.styles';

const icons = { copied: Check, failed: X };

/** Copies a text and says how that went. With `quiet` it is only an icon. */
export function CopyText({
  text,
  label,
  quiet = false,
}: {
  text: string;
  label: string;
  quiet?: boolean;
}) {
  const { result, copy } = useCopy();
  const Icon = result ? icons[result] : Copy;
  return (
    <>
      <button
        type="button"
        aria-label={label}
        onClick={() => void copy(text)}
        className={quiet ? styles.copyQuiet : styles.copy}
      >
        <Icon aria-hidden className={styles.tabIcon} />
        {!quiet && 'Copy'}
      </button>
      <output className={result === 'failed' ? styles.failed : 'sr-only'}>
        {result === 'copied' && 'Copied'}
        {result === 'failed' && 'Couldn’t copy. Select the text instead.'}
      </output>
    </>
  );
}
