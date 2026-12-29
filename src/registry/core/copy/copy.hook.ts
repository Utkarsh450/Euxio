import { useEffect, useState } from 'react';

export type CopyState = 'idle' | 'copied' | 'failed';

const toClipboard = async (text: string) => navigator.clipboard.writeText(text);

/** Copies text and says for a moment how it went. `send` can take the text somewhere else. */
export function useCopy(send: (text: string) => Promise<void> | void = toClipboard) {
  const [state, setState] = useState<CopyState>('idle');
  /** Copying twice shows the answer for the full time again. */
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (turn === 0) return undefined;
    const timer = setTimeout(() => setState('idle'), 1800);
    return () => clearTimeout(timer);
  }, [turn]);

  async function copy(text: string) {
    try {
      await send(text);
      setState('copied');
    } catch {
      setState('failed');
    }
    setTurn((now) => now + 1);
  }
  return { state, copy };
}
