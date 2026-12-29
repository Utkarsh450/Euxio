import { motion, useSpring, useReducedMotion, useTransform } from 'motion/react';
import { useEffect } from 'react';
import { activityRingsStyles as styles } from './activity-rings.styles';

interface RingProps {
  part: number;
  radius: number;
  thickness: number;
  color: string;
}

/** One ring. Past a full turn its tip lies on top of its own start. */
export function Ring({ part, radius, thickness, color }: RingProps) {
  const reducedMotion = useReducedMotion();
  const turn = useSpring(part, { stiffness: 90, damping: 18 });
  useEffect(() => {
    if (reducedMotion) turn.jump(part);
    else turn.set(part);
  }, [turn, part, reducedMotion]);

  const strokeDasharray = useTransform(turn, (now) => `${Math.min(1, Math.max(0, now))} 2`);
  const rotate = useTransform(turn, (now) => Math.max(0, now) * 360);
  /* The shadow only makes sense where the tip covers the ring. */
  const shadow = useTransform(turn, [0.93, 1], [0, 1]);
  const circle = { cx: 50, cy: 50, r: radius, strokeWidth: thickness } as const;

  return (
    <g fill="none" stroke={color}>
      <circle {...circle} className={styles.track} />
      <motion.circle
        {...circle}
        data-arc=""
        pathLength={1}
        strokeLinecap="round"
        transform="rotate(-90 50 50)"
        style={{ strokeDasharray }}
      />
      <motion.g style={{ rotate, transformBox: 'view-box', transformOrigin: '50% 50%' }}>
        <motion.circle
          cx={51.6}
          cy={50 - radius}
          r={thickness / 2}
          stroke="none"
          fill="#000"
          style={{ opacity: shadow }}
          className={styles.shadow}
        />
        <circle cx={50} cy={50 - radius} r={thickness / 2} stroke="none" fill={color} />
      </motion.g>
    </g>
  );
}
