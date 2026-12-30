import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { instant } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import type { PictureStripProps } from './picture-strip.types';

const wide = { type: 'spring', bounce: 0.14, visualDuration: 0.5 } as const;

/** Photos side by side. The one you point at, focus or tap takes most of the room. */
export function PictureStrip({
  pictures,
  label,
  defaultOpen = 0,
  slant = 8,
  onSelect,
  className,
  ...props
}: PictureStripProps) {
  const [open, setOpen] = useState(defaultOpen);
  const still = useReducedMotion() ?? false;
  const move = still ? instant : wide;
  return (
    <section
      {...props}
      aria-label={label}
      className={cn('@container h-80 w-full overflow-hidden rounded-3xl', className)}
    >
      {/* Wider than its frame, because the lean would leave empty corners. */}
      <div style={{ transform: `skewX(${-slant}deg)` }} className="-mx-[7%] flex h-full gap-1.5">
        {pictures.map((picture, index) => {
          const isOpen = index === open;
          return (
            <motion.button
              key={picture.id}
              type="button"
              aria-pressed={isOpen}
              initial={false}
              animate={{ flexGrow: isOpen ? 7 : 1 }}
              transition={move}
              // Only when the hand moves. The photos move below a hand that rests, too.
              onPointerMove={(event) => {
                const moved = event.movementX !== 0 || event.movementY !== 0;
                if (moved && event.pointerType !== 'touch') setOpen(index);
              }}
              onFocus={(event) => {
                if (event.currentTarget.matches(':focus-visible')) setOpen(index);
              }}
              onClick={() => {
                // With a finger the first tap opens it, and the next one chooses it.
                if (isOpen) onSelect?.(picture);
                else setOpen(index);
              }}
              className="group/strip relative h-full min-w-0 basis-0 cursor-pointer overflow-hidden outline-none"
            >
              <motion.img
                src={picture.src}
                alt=""
                draggable={false}
                initial={false}
                animate={{ scale: isOpen ? 1.04 : 1.22 }}
                transition={move}
                style={{ skewX: slant, x: '-50%' }}
                className={cn(
                  'absolute top-0 left-1/2 h-full w-[92cqw] max-w-none object-cover transition-[filter] duration-300',
                  !isOpen && 'brightness-75 saturate-[0.75] group-hover/strip:brightness-100',
                )}
              />
              <motion.span
                initial={false}
                animate={{ opacity: isOpen ? 1 : 0, y: isOpen || still ? 0 : 14 }}
                transition={isOpen ? { ...move, delay: still ? 0 : 0.12 } : { duration: 0.12 }}
                style={{ skewX: slant }}
                className="absolute -inset-x-1/6 bottom-0 flex flex-col bg-linear-to-t from-black/75 to-transparent px-[26%] pt-16 pb-5 text-left whitespace-nowrap text-white"
              >
                <span className="truncate text-lg font-semibold tracking-tight">
                  {picture.title}
                </span>
                {picture.note && (
                  <span className="truncate text-sm text-white/85">{picture.note}</span>
                )}
              </motion.span>
              <span className="pointer-events-none absolute inset-1 rounded-sm group-focus-visible/strip:outline-3 group-focus-visible/strip:outline-white" />
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
