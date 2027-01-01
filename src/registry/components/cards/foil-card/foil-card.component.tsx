import { motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { patterns } from './foil-card.foils';
import { useFoil } from './foil-card.hook';
import type { FoilCardProps } from './foil-card.types';

const layer = 'pointer-events-none absolute inset-0 rounded-[inherit]';

/** A card with holographic foil. Your content lies on it, the light goes over it. */
export function FoilCard({
  foil = 'rainbow',
  pattern = 'waves',
  shine = 0.8,
  max = 14,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: FoilCardProps) {
  const card = useFoil(foil, max);
  return (
    <div
      {...props}
      ref={card.root}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        card.follow(event);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        card.rest();
      }}
      className={cn('aspect-[1.586] w-80 rounded-2xl perspective-[900px]', className)}
    >
      <motion.div
        style={{
          rotateX: card.rotateX,
          rotateY: card.rotateY,
          scale: card.scale,
          boxShadow: card.shadow,
        }}
        className="relative isolate size-full overflow-hidden rounded-[inherit] bg-[#101116] text-white"
      >
        {/* The foil over all of it, dim, and then once more in the lines that are pressed into it. */}
        <motion.div
          aria-hidden
          style={{ maskImage: card.window, opacity: shine }}
          className={cn(layer, 'overflow-hidden')}
        >
          <motion.div
            style={{ backgroundImage: card.bands, x: card.x }}
            className="absolute -inset-1/2 brightness-[0.7] saturate-125"
          />
        </motion.div>
        <div aria-hidden style={{ maskImage: patterns[pattern], opacity: shine }} className={layer}>
          <motion.div style={{ maskImage: card.window }} className={cn(layer, 'overflow-hidden')}>
            <motion.div
              style={{ backgroundImage: card.bands, x: card.x }}
              className="absolute -inset-1/2 brightness-150 hue-rotate-[50deg]"
            />
          </motion.div>
        </div>
        <div className="relative size-full">{children}</div>
        <motion.div
          aria-hidden
          style={{ backgroundImage: card.light, opacity: shine }}
          className={cn(layer, 'mix-blend-overlay')}
        />
        <div
          aria-hidden
          className={cn(
            layer,
            'shadow-[inset_0_0.5px_0.5px_rgb(255_255_255/0.55),inset_0_0_0_1px_rgb(255_255_255/0.14)]',
          )}
        />
      </motion.div>
    </div>
  );
}
