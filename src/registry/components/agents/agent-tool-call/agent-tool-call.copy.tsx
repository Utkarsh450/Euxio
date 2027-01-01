import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { agentToolCallStyles as styles } from './agent-tool-call.styles';

const words = { idle: 'Copy', copied: 'Copied', failed: 'Not copied' } as const;

/** Copies one part. If the browser does not allow it, it says so. */
export function CopyButton({ text, what }: { text: string; what: string }) {
  const [state, setState] = useState<keyof typeof words>('idle');
  useEffect(() => {
    if (state === 'idle') return undefined;
    const timer = setTimeout(() => setState('idle'), 1600);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
  };

  return (
    <button type="button" onClick={() => void copy()} className={styles.copy}>
      {state === 'copied' ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite">{words[state]}</span> <span className="sr-only">{what}</span>
    </button>
  );
}
