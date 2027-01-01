import { useState, type ReactNode, type Ref } from 'react';
import { cn } from '@/registry/core/utils';

interface LayerProps {
  /** Only the newest content is alive. The others keep their last look until the wave has passed. */
  isTop: boolean;
  ref?: Ref<HTMLDivElement> | undefined;
  children: ReactNode;
}

export function Layer({ isTop, ref, children }: LayerProps) {
  const [kept, setKept] = useState(children);
  if (isTop && kept !== children) setKept(children);
  return (
    <div
      ref={ref}
      data-layer=""
      inert={!isTop}
      aria-hidden={!isTop}
      className={cn(!isTop && 'absolute inset-x-0 top-0')}
    >
      {isTop ? children : kept}
    </div>
  );
}
