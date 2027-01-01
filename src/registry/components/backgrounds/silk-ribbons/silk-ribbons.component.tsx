import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createSilkRibbons } from './silk-ribbons.engine';
import type { SilkRibbonsProps } from './silk-ribbons.types';

const palette = ['#ff4f7b', '#ff9a3d', '#7c5cff', '#22b8e6'] as const;

/** Ribbons behind your content. They follow the pointer, fly out on a tap, and whirl while you hold. */
export function SilkRibbons({
  colors = palette,
  thickness = 46,
  length = 1,
  speed = 1,
  className,
  children,
  ...props
}: SilkRibbonsProps) {
  const settings = useMemo(
    () => ({ colors, thickness, length, speed }),
    [colors, thickness, length, speed],
  );
  const { host, canvas } = useCanvasEngine(createSilkRibbons, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
