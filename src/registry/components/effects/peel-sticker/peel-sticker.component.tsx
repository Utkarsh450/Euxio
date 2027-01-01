import { motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { usePeel } from './peel-sticker.hook';
import type { PeelStickerProps } from './peel-sticker.types';

const sheet = 'absolute inset-0 overflow-hidden rounded-[inherit]';

/** A sticker over something. Pull its corner, and it comes off like paper. */
export function PeelSticker({
  children,
  under,
  label,
  back = '#f4f1ea',
  onPeel,
  className,
  ...props
}: PeelStickerProps) {
  const peel = usePeel(onPeel);
  const isOn = peel.state !== 'off';
  return (
    <div
      {...props}
      ref={peel.root}
      className={cn('relative isolate h-44 w-72 rounded-3xl select-none', className)}
    >
      <div
        ref={peel.below}
        tabIndex={-1}
        inert={isOn}
        className="absolute inset-0 overflow-hidden rounded-[inherit] outline-none"
      >
        {under}
      </div>
      {isOn && (
        <motion.div style={{ opacity: peel.fade }} className="absolute inset-0 rounded-[inherit]">
          <motion.div
            aria-hidden
            style={{ clipPath: peel.ready ? peel.front : 'none' }}
            className={sheet}
          >
            {children}
            <motion.div style={{ backgroundImage: peel.shade }} className="absolute inset-0" />
          </motion.div>
          {/* The shadow belongs to the frame, because the clip would cut it off. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 drop-shadow-[-3px_-3px_7px_rgb(0_0_0/0.3)]"
          >
            <motion.div
              style={{
                clipPath: peel.back,
                transform: peel.turn,
                backgroundColor: back,
                backgroundImage: peel.bend,
              }}
              className="absolute inset-0 origin-top-left rounded-[inherit]"
            />
          </div>
          <button
            type="button"
            aria-label={label}
            {...peel.grip}
            onClick={peel.press}
            // Not round like the sticker, because people take it right at the corner.
            className="peer/peel absolute inset-0 cursor-grab touch-none outline-none active:cursor-grabbing"
          />
          <span className="pointer-events-none absolute inset-0 rounded-[inherit] peer-focus-visible/peel:outline-3 peer-focus-visible/peel:outline-offset-3 peer-focus-visible/peel:outline-ring" />
        </motion.div>
      )}
    </div>
  );
}
