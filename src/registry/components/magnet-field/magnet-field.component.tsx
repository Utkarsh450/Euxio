import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createMagnetField } from './magnet-field.engine';
import type { MagnetFieldProps } from './magnet-field.types';

/** Needles behind your content. The pointer is a magnet: click to turn its poles, hold to draw them in. */
export function MagnetField({
  north = '#ff3d5a',
  south = '#2f7bff',
  gap = 26,
  speed = 1,
  className,
  children,
  ...props
}: MagnetFieldProps) {
  const settings = useMemo(() => ({ north, south, gap, speed }), [north, south, gap, speed]);
  const { host, canvas } = useCanvasEngine(createMagnetField, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
