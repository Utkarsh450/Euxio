import { useCallback, useMemo, useState } from 'react';
import { ShaderBackdrop } from '@/registry/core/shader';
import { cn } from '@/registry/core/utils';
import { waterPictureShader } from './water-picture.shader';
import type { WaterPictureProps } from './water-picture.types';

const colors = ['#ffffff', '#ffffff', '#ffffff'] as const;

/** A picture under water. The normal picture stays in the page, and shows when nothing may move. */
export function WaterPicture({
  src,
  alt,
  strength = 1,
  speed = 1,
  className,
  ...props
}: WaterPictureProps) {
  const [wet, setWet] = useState(false);
  const values = useMemo(() => ({ uStrength: strength }), [strength]);
  const onPicture = useCallback(() => setWet(true), []);
  return (
    <ShaderBackdrop
      {...props}
      trail
      fragment={waterPictureShader}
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
        className={cn('size-full object-cover', wet && 'opacity-0')}
      />
    </ShaderBackdrop>
  );
}
