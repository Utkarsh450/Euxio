import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, type RefObject } from 'react';

/** Something that draws itself, outside of React. */
export interface Stage<Options> {
  change: (options: Options) => void;
  destroy: () => void;
}

/**
 * Sets up a stage in the element, and hands it new options without starting again.
 * `make` gets the element, the options, and whether the person prefers less motion.
 */
export function useStage<Options, Made extends Stage<Options>>(
  host: RefObject<HTMLElement | null>,
  make: (host: HTMLElement, options: Options, still: boolean) => Made,
  options: Options,
): RefObject<Made | null> {
  const stage = useRef<Made | null>(null);
  const latest = useRef(options);
  const still = useReducedMotion() ?? false;
  useEffect(() => {
    latest.current = options;
    stage.current?.change(options);
  });
  useEffect(() => {
    if (!host.current) return undefined;
    const made = make(host.current, latest.current, still);
    stage.current = made;
    return () => {
      made.destroy();
      stage.current = null;
    };
  }, [host, make, still]);
  return stage;
}
