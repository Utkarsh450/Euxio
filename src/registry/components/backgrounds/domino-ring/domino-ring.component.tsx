import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createDominoRing } from './domino-ring.engine';
import type { DominoRingProps } from './domino-ring.types';

const palette = ['#5b7cff', '#a463ff', '#ff6aa8', '#ffb04a', '#3ecf9b'] as const;

/** Dominoes in a ring around your content. A click tips one, and the rest follow in both directions. */
export function DominoRing({
  colors = palette,
  count = 96,
  waves = 5,
  speed = 1,
  className,
  children,
  ...props
}: DominoRingProps) {
  const settings = useMemo(() => ({ colors, count, waves, speed }), [colors, count, waves, speed]);
  const { host, canvas } = useCanvasEngine(createDominoRing, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
