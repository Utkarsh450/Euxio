import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createKoiPond } from './koi-pond.engine';
import type { KoiPondProps } from './koi-pond.types';

const palette = ['#f2622a', '#e23b2e', '#f7a531', '#31434d'] as const;

/** A pond behind your content. Click to feed the fish. A resting pointer makes them curious. */
export function KoiPond({
  water = '#5cc3c4',
  colors = palette,
  fish = 9,
  size = 1,
  speed = 1,
  className,
  children,
  ...props
}: KoiPondProps) {
  const settings = useMemo(
    () => ({ water, colors, fish, size, speed }),
    [water, colors, fish, size, speed],
  );
  const { host, canvas } = useCanvasEngine(createKoiPond, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
