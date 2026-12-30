import { useMemo } from 'react';
import { ShaderBackdrop, type ShaderColors } from '@/registry/core/shader';
import { cn } from '@/registry/core/utils';
import { usePictureTurn } from './picture-turn.hook';
import type { TurningPictureProps } from './picture-turn.types';

interface Props extends TurningPictureProps {
  fragment: string;
  colors: ShaderColors;
  speed: number;
  /** Numbers for the shader. It also gets `uGone`, `uFromX` and `uFromY`. */
  values: Readonly<Record<string, number>>;
  leaves: number;
  arrives: number;
}

/** A picture that is a button for the next one, with a shader that shows how it goes. */
export function TurningPicture({
  pictures,
  label = 'Next picture',
  onTurn,
  fragment,
  values,
  leaves,
  arrives,
  className,
  ...props
}: Props) {
  const { shown, below, ready, gone, fromX, fromY, onPicture, turn } = usePictureTurn({
    pictures,
    leaves,
    arrives,
    onTurn,
  });
  const all = useMemo(
    () => ({
      ...values,
      uGone: () => gone.get(),
      uFromX: () => fromX.get(),
      uFromY: () => fromY.get(),
    }),
    [values, gone, fromX, fromY],
  );
  if (!shown) return null;
  return (
    <ShaderBackdrop
      {...props}
      fragment={fragment}
      picture={shown.src}
      onPicture={onPicture}
      values={all}
      className={cn('bg-muted select-none', className)}
    >
      {arrives === 0 && below && ready && (
        <img
          src={below.src}
          alt=""
          draggable={false}
          className="absolute inset-0 -z-2 size-full object-cover"
        />
      )}
      <img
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
