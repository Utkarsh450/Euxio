import { useMemo } from 'react';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createSoapBubbles } from './soap-bubbles.engine';
import type { SoapBubblesProps } from './soap-bubbles.types';

const palette = ['#ff6ac1', '#ffc857', '#5ff0c0', '#4db5ff', '#a68bff'] as const;

/** Bubbles behind your content. Click one to pop it, or hold beside them to blow a new one. */
export function SoapBubbles({
  colors = palette,
  count = 22,
  size = 1,
  speed = 1,
  onPop,
  className,
  children,
  ...props
}: SoapBubblesProps) {
  const settings = useMemo(
    () => ({ colors, count, size, speed, onPop }),
    [colors, count, size, speed, onPop],
  );
  const { host, canvas } = useCanvasEngine(createSoapBubbles, settings);
  return (
    <div {...props} ref={host} className={cn('relative isolate overflow-hidden', className)}>
      <CanvasLayer canvas={canvas} />
      {children}
    </div>
  );
}
