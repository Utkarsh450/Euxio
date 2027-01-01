import { motion, useMotionValue, useReducedMotion, animate } from 'motion/react';
import { useEffect } from 'react';
import { instant } from '@/registry/core/motion';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { Widget } from '@/registry/core/widget';
import { inCircle, nameOf, nearest } from './compass-widget.logic';
import { compassWidgetStyles as styles } from './compass-widget.styles';
import type { CompassWidgetProps } from './compass-widget.types';

const ticks = Array.from({ length: 60 }, (_, index) => index * 6);
const letters = ['N', 'E', 'S', 'W'] as const;
/** Swings past its goal and back, like a needle in oil. */
const needle = { type: 'spring', stiffness: 60, damping: 9 } as const;
const degrees = (value: number) => `${value}°`;

/** The dial turns the short way round, also past north. */
export function CompassWidget({ heading, tone = 'ink', className, ...props }: CompassWidgetProps) {
  const still = useReducedMotion();
  const turn = useMotionValue(-heading);
  useEffect(() => {
    const move = animate(turn, nearest(turn.get(), -heading), still ? instant : needle);
    return () => move.stop();
  }, [heading, still, turn]);
  return (
    <Widget
      {...props}
      tone={tone}
      shape="circle"
      aria-label="Compass"
      className={cn(styles.root, className)}
    >
      <motion.div aria-hidden data-dial="" style={{ rotate: turn }} className={styles.dial}>
        <svg viewBox="0 0 100 100" className={styles.svg}>
          {ticks.map((angle) => (
            <line
              key={angle}
              x1="50"
              x2="50"
              y1="5"
              y2={angle % 30 === 0 ? 11 : 8.5}
              transform={`rotate(${angle} 50 50)`}
              className={cn(styles.tick, angle % 30 === 0 && styles.strong)}
            />
          ))}
          {letters.map((letter, index) => (
            <text
              key={letter}
              x="50"
              y="19.5"
              textAnchor="middle"
              transform={`rotate(${index * 90} 50 50)`}
              className={cn(styles.letter, letter === 'N' && styles.north)}
            >
              {letter}
            </text>
          ))}
          <path d="M50 24 l4.5 8 h-9 z" className={styles.pointer} />
        </svg>
      </motion.div>
      <p className={styles.middle}>
        <RollingNumber
          value={Math.round(inCircle(heading)) % 360}
          format={degrees}
          className={styles.degrees}
        />
        <span className={styles.name}>{nameOf(heading)}</span>
      </p>
    </Widget>
  );
}
