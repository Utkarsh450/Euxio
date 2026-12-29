import { useEffect, useRef, useState } from 'react';

/** Enough for a sleeping laptop or a busy graphics card, without retrying forever. */
const MAX_RECOVERIES = 3;

/**
 * Browsers can take the graphics card away from a page, which leaves its canvas blank.
 * Use `version` as the key of the canvas, so it is drawn again.
 */
export function useCanvasRecovery() {
  const ref = useRef<HTMLDivElement>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const area = ref.current;
    const recover = () => setVersion((now) => Math.min(now + 1, MAX_RECOVERIES));
    // This event does not bubble, so listen on the way down.
    area?.addEventListener('webglcontextlost', recover, true);
    return () => area?.removeEventListener('webglcontextlost', recover, true);
  }, []);

  return { ref, version };
}
