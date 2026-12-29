import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createZenGarden } from './zen-garden.engine';
import type { ZenGardenProps } from './zen-garden.types';

/** A garden of sand behind your content. Move to rake it. Click to set a stone, or to take one away. */
export function ZenGarden({
  sand = '#ecdfc8',
  teeth = 6,
  gap = 9,
  className,
  children,
  ...props
}: ZenGardenProps) {
  const settings = useMemo(() => ({ sand, teeth, gap }), [sand, teeth, gap]);
  const { host, canvas } = useCanvasEngine(createZenGarden, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
