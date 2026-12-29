import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createFairyLights } from './fairy-lights.engine';
import type { FairyLightsProps } from './fairy-lights.types';

const palette = ['#ff4d4d', '#ffb020', '#2fd17a', '#3d9bff', '#d264ff'] as const;

/** Strings of lights behind your content. Brush past them, or click a bulb to switch it. */
export function FairyLights({
  colors = palette,
  strings = 2,
  gap = 68,
  wind = 0.35,
  twinkle = true,
  className,
  children,
  ...props
}: FairyLightsProps) {
  const settings = useMemo(
    () => ({ colors, strings, gap, wind, twinkle }),
    [colors, strings, gap, wind, twinkle],
  );
  const { host, canvas } = useCanvasEngine(createFairyLights, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
