import { Check, Copy } from 'lucide-react';
import { useCopy } from '@/shared/lib/use-copy';
import { componentPageStyles as styles } from './component-page.styles';

export function ComponentCopy({ name, text }: { name: string; text: string }) {
  const { result, copy } = useCopy();
  const Icon = result === 'copied' ? Check : Copy;
  return (
    <>
      <button
        type="button"
        aria-label={`Copy ${name}`}
        onClick={() => void copy(text)}
        className={styles.copy}
      >
        <Icon aria-hidden className="size-4" />
      </button>
      <output className="sr-only">
        {result === 'copied' && 'Copied'}
        {result === 'failed' && 'Couldn’t copy. Select the text instead.'}
      </output>
    </>
  );
}
