import { useMemo, useRef } from 'react';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createTree } from './dot-tree.engine';
import type { DotTreeProps } from './dot-tree.types';

/** A goal that grows. At first there is a trunk, and when you are there it stands full of leaves. */
export function DotTree({
  value,
  label,
  season = 'summer',
  dotSize = 6,
  seed = 7,
  className,
  ...props
}: DotTreeProps) {
  const host = useRef<HTMLDivElement>(null);
  const settings = useMemo(
    () => ({ value, season, dotSize: Math.max(3, Math.min(14, dotSize)), seed }),
    [value, season, dotSize, seed],
  );
  useStage(host, createTree, settings);
  return (
    <div {...props} className={cn('relative h-80 w-full touch-pan-y select-none', className)}>
      <div ref={host} aria-hidden className="absolute inset-0" />
      <progress
        aria-label={label}
        max={100}
        value={Math.round(Math.max(0, Math.min(1, value)) * 100)}
        className="sr-only"
      />
    </div>
  );
}
