import { useMemo } from 'react';
import { ShaderBackdrop, type ShaderColors } from '@/registry/core/shader';
import { cn } from '@/registry/core/utils';
import { useBurnAway } from './burn-away.hook';
import { burnAwayShader } from './burn-away.shader';
import type { BurnAwayProps } from './burn-away.types';

const fire: ShaderColors = ['#fff3c4', '#ff9a2e', '#e8320a'];

/** Touch a picture and it catches fire there. The next one lies below the ashes. */
export function BurnAway({
  pictures,
  label = 'Next picture',
  ragged = 1,
  duration = 2.6,
  colors = fire,
  speed = 1,
  onTurn,
  className,
  ...props
}: BurnAwayProps) {
  const { shown, below, ready, burning, gone, fromX, fromY, onPicture, turn } = useBurnAway({
    pictures,
    duration,
    onTurn,
  });
  const values = useMemo(
    () => ({
      uRagged: ragged,
      uGone: () => gone.get(),
      uFromX: () => fromX.get(),
      uFromY: () => fromY.get(),
    }),
    [ragged, gone, fromX, fromY],
  );
  if (!shown) return null;
  return (
    <ShaderBackdrop
      {...props}
      fragment={burnAwayShader}
      picture={shown.src}
      onPicture={onPicture}
      colors={colors}
      // Without fire nothing moves, so nothing has to be drawn.
      speed={burning ? speed : 0}
      values={values}
      className={cn('bg-muted select-none', className)}
    >
      {below && ready && (
        <img
          loading="lazy"
          src={below.src}
          alt=""
          draggable={false}
          className="absolute inset-0 -z-2 size-full object-cover"
        />
      )}
      <img
        loading="lazy"
        src={shown.src}
        alt={shown.alt}
        draggable={false}
        className={cn('size-full object-cover', ready && 'opacity-0')}
      />
      {pictures.length > 1 && (
        <button
          type="button"
          aria-label={label}
          onClick={turn}
          className="absolute inset-0 cursor-pointer rounded-[inherit] -outline-offset-4 focus-visible:outline-3 focus-visible:outline-white"
        />
      )}
    </ShaderBackdrop>
  );
}
