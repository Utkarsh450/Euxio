import { motion, useMotionValue, useTransform } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { LiftProvider, useLift, useTilt } from './tilt-card.hook';
import { tiltCardStyles as styles } from './tilt-card.styles';
import type { TiltCardProps, TiltLayerProps } from './tilt-card.types';

/** A card that leans toward the pointer. Put parts in a `TiltLayer` to lift them off it. */
export function TiltCard({
  max = 12,
  glare = true,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: TiltCardProps) {
  const tilt = useTilt(max);
  return (
    <div
      {...props}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        tilt.onPointerMove(event);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        tilt.rest();
      }}
      className={styles.frame}
    >
      <motion.div
        style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }}
        className={cn(styles.card, className)}
      >
        <LiftProvider value={tilt.lift}>{children}</LiftProvider>
        {glare && (
          <motion.div
            aria-hidden
            style={{ background: tilt.glare, opacity: tilt.lift }}
            className={styles.glare}
          />
        )}
      </motion.div>
    </div>
  );
}

/** Must be a direct child of the card or of another layer. */
export function TiltLayer({ depth, className, ...props }: TiltLayerProps) {
  const flat = useMotionValue(0);
  const z = useTransform(useLift() ?? flat, (lift) => lift * depth);
  return <motion.div {...props} style={{ z }} className={cn(styles.layer, className)} />;
}
