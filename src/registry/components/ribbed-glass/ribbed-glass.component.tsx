import { useCallback, useMemo, useState } from 'react';
import { ShaderBackdrop } from '@/registry/core/shader';
import { cn } from '@/registry/core/utils';
import { ribbedGlassShader } from './ribbed-glass.shader';
import type { RibbedGlassProps } from './ribbed-glass.types';

const colors = ['#ffffff', '#ffffff', '#ffffff'] as const;

/** Ribbed glass that slides over a picture with the pointer. The normal picture stays in the page. */
export function RibbedGlass({
  src,
  alt,
  ribs = 22,
  bend = 1,
  edge = 0.38,
  speed = 1,
  className,
  ...props
}: RibbedGlassProps) {
  const [ready, setReady] = useState(false);
  const values = useMemo(() => ({ uRibs: ribs, uBend: bend, uEdge: edge }), [ribs, bend, edge]);
  const onPicture = useCallback(() => setReady(true), []);
  return (
    <ShaderBackdrop
      {...props}
      fragment={ribbedGlassShader}
      picture={src}
      onPicture={onPicture}
      colors={colors}
      speed={speed}
      values={values}
      className={cn('bg-muted select-none', className)}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        className={cn('size-full object-cover', ready && 'opacity-0')}
      />
    </ShaderBackdrop>
  );
}
