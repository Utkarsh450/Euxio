import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRef } from 'react';
import { cn } from '@/registry/core/utils';
import { useLightbox } from './lightbox.hook';
import type { LightboxProps } from './lightbox.types';

const round =
  'absolute inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-white/14 text-white outline-none transition-colors duration-150 hover:bg-white/24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white *:[svg]:size-5';

/** A row of photos. Each one grows to the whole screen from where it is, and goes back there. */
export function Lightbox({ pictures, className, ...props }: LightboxProps) {
  const row = useRef<HTMLUListElement>(null);
  const box = useLightbox(row, pictures.length);
  const shown = box.index === null ? undefined : pictures[box.index];
  return (
    <>
      <ul {...props} ref={row} className={cn('grid grid-cols-3 gap-2', className)}>
        {pictures.map((picture, i) => (
          <li key={picture.id}>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => box.show(i)}
              className="block aspect-square w-full cursor-zoom-in overflow-hidden rounded-[14px] outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <img
                data-thumb
                src={picture.src}
                alt={picture.alt}
                draggable={false}
                // It is the same photo that flies, so its place stays empty meanwhile.
                className={cn('size-full object-cover', box.index === i && 'opacity-0')}
              />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={box.dialog}
        aria-label={shown?.alt ?? 'Photo'}
        onCancel={(event) => {
          event.preventDefault();
          box.close();
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') box.step(1);
          if (event.key === 'ArrowLeft') box.step(-1);
        }}
        className={cn(
          'fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent outline-none backdrop:bg-transparent',
          // On its way back it is no longer in the way of the page.
          box.closing && 'pointer-events-none',
        )}
      >
        <motion.div
          aria-hidden
          onClick={box.close}
          style={{ opacity: box.shade }}
          className="absolute inset-0 bg-black/90"
        />
        {shown && (
          <>
            <motion.div
              {...box.grip}
              style={box.frame}
              className="absolute top-0 left-0 cursor-grab touch-none overflow-hidden select-none active:cursor-grabbing"
            >
              <AnimatePresence initial={false}>
                <motion.img
                  key={shown.id}
                  src={shown.full ?? shown.src}
                  alt={shown.alt}
                  draggable={false}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="absolute inset-0 size-full object-cover"
                />
              </AnimatePresence>
            </motion.div>
            <motion.p
              aria-hidden
              style={{ opacity: box.shade }}
              className="pointer-events-none absolute inset-x-16 bottom-6 truncate text-center text-sm text-white"
            >
              {shown.alt}
            </motion.p>
            <motion.div style={{ opacity: box.shade }}>
              <button
                type="button"
                aria-label="Close"
                onClick={box.close}
                className={cn(round, 'top-4 right-4')}
              >
                <X aria-hidden />
              </button>
              {pictures.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Photo before"
                    onClick={() => box.step(-1)}
                    className={cn(round, 'bottom-3.5 left-4 sm:top-1/2 sm:bottom-auto sm:-mt-5.5')}
                  >
                    <ChevronLeft aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() => box.step(1)}
                    className={cn(round, 'right-4 bottom-3.5 sm:top-1/2 sm:bottom-auto sm:-mt-5.5')}
                  >
                    <ChevronRight aria-hidden />
                  </button>
                </>
              )}
            </motion.div>
          </>
        )}
      </dialog>
    </>
  );
}
