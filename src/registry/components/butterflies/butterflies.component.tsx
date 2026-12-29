import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createButterflies } from './butterflies.engine';
import type { ButterfliesProps } from './butterflies.types';

const palette = ['#ff8a1f', '#2f8bff', '#ffd02e', '#e8468f', '#28b88a'] as const;

/** Butterflies behind your content. Quick hands and clicks startle them. Hold the pointer still for a visit. */
export function Butterflies({
  colors = palette,
  count = 12,
  size = 1,
  calm = 1,
  className,
  children,
  ...props
}: ButterfliesProps) {
  const settings = useMemo(() => ({ colors, count, size, calm }), [colors, count, size, calm]);
  const { host, canvas } = useCanvasEngine(createButterflies, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
