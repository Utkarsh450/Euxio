import { useEffect, useState } from 'react';

/** Milliseconds before anything is shown, so a fast answer causes no flash. */
export const PATIENCE = 150;

/** True once loading has taken long enough to be worth showing. */
export function useSlowLoading(loading: boolean): boolean {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!loading) return undefined;
    const timer = setTimeout(() => setSlow(true), PATIENCE);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [loading]);
  return loading && slow;
}
