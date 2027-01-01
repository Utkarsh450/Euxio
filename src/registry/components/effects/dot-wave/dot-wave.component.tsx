import { motion, useReducedMotion } from 'motion/react';
import { useContentHeight } from '@/registry/core/content-height';
import { hues } from '@/registry/core/hues';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { useDotWave } from './dot-wave.hook';
import { Layer } from './dot-wave.layer';
import type { DotWaveProps } from './dot-wave.types';

const fire = [hues.amber, hues.orange, hues.red, hues.blue, hues.teal] as const;

/** A card that becomes another one: a wave of dots runs from the button you press and rewrites it. */
export function DotWave({
  state,
  children,
  colors = fire,
  gap = 5,
  speed = 1,
  className,
  onClickCapture,
  ...props
}: DotWaveProps) {
  const still = useReducedMotion() ?? false;
  const wave = useDotWave({ state, colors, gap, speed });
  const { ref, height } = useContentHeight();
  return (
    <div
      {...props}
      ref={wave.host}
      onClickCapture={(event) => {
        wave.press(event);
        onClickCapture?.(event);
      }}
      className={cn('relative isolate overflow-hidden', className)}
    >
      <motion.div
        initial={false}
        animate={{ height: height ?? 'auto' }}
        transition={still ? instant : { ...spring, visualDuration: 0.45 }}
      >
        <div ref={ref}>
          {wave.layers.map(({ key, isTop }) => (
            <Layer key={key} isTop={isTop} ref={isTop ? wave.current : undefined}>
              {children}
            </Layer>
          ))}
        </div>
      </motion.div>
      <canvas
        ref={wave.canvas}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-1 size-full"
      />
    </div>
  );
}
