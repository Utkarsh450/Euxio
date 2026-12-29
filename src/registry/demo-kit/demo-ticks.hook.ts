import { useEffect, useEffectEvent, useRef } from 'react';

/** Makes up new data every few moments, but only while people can see the demo. */
export function useDemoTicks(every: number, tick: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const onTick = useEffectEvent(tick);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    let timer: ReturnType<typeof setInterval> | undefined;
    const sight = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry?.isIntersecting) timer = setInterval(() => onTick(), every);
    });
    sight.observe(element);
    return () => {
      clearInterval(timer);
      sight.disconnect();
    };
  }, [every]);
  return ref;
}
