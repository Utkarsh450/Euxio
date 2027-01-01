import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createPaperMarbling } from './paper-marbling.engine';
import type { PaperMarblingProps } from './paper-marbling.types';

const palette = ['#1f3f77', '#f4ead8', '#e2553d', '#f2b84b', '#2e8f8a', '#f7d9cf'] as const;

/** Floating paint behind your content. Move to comb it, click to drop some, or hold to grow rings. */
export function PaperMarbling({
  colors = palette,
  size = 1,
  comb = 1,
  className,
  children,
  ...props
}: PaperMarblingProps) {
  const settings = useMemo(() => ({ colors, size, comb }), [colors, size, comb]);
  const { host, canvas } = useCanvasEngine(createPaperMarbling, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
