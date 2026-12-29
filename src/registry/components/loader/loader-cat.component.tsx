import { motion } from 'motion/react';
import { roll, swish } from './loader.motion';
import { loaderStyles as styles } from './loader.styles';

const eye = (x: number, isMoving: boolean) => (
  <g>
    <ellipse cx={x} cy="25" rx="3.6" ry="4" className="fill-background" />
    <motion.circle
      cx={x}
      cy="26"
      r="1.9"
      fill="currentColor"
      animate={isMoving ? { x: [-1.4, 1.4, -1.4] } : {}}
      transition={roll}
    />
  </g>
);

/** A cat that lies down and watches a ball of yarn roll past. */
export function LoaderCat({ isMoving }: { isMoving: boolean }) {
  return (
    <svg viewBox="0 0 96 64" className={styles.drawing}>
      <motion.path
        d="M76 48c12 0 16-8 12-17-1.5-3.5 2-6 4-3"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        style={{ transformBox: 'fill-box', originX: 0, originY: 1 }}
        animate={isMoving ? { rotate: [-7, 9, -7] } : {}}
        transition={swish}
      />
      {/* The body, with two paws in front */}
      <path d="M20 46V36C20 24 34 24 46 25c20 1 34 8 34 20q0 7-7 7H25Z" fill="currentColor" />
      <path d="M22 48.5h7M35 48.5h7" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <path
        d="M66 51.5c-9 0-11-9-4-13"
        fill="none"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="stroke-background"
        opacity="0.35"
      />
      <path
        d="M15 10.5q1-2.5 3-.5l7 5.5q5-1.5 10 0l7-5.5q2-2 3 .5l2 13C48 34 41 39 30 39S12 34 13 23.5Z"
        fill="currentColor"
      />
      {eye(23, isMoving)}
      {eye(37, isMoving)}
      <path d="M28.5 30h3l-1.5 1.8Z" className="fill-background" />
      <path
        d="M10 28l-6-1M10.5 31.5l-6 1.5M50 28l6-1M49.5 31.5l6 1.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.6"
      />
      <motion.g
        animate={isMoving ? { x: [0, 60, 0], rotate: [0, 420, 0] } : {}}
        transition={roll}
        style={{ transformBox: 'fill-box', originX: 0.5, originY: 0.5 }}
      >
        <circle cx="16" cy="57" r="6" className="fill-primary" />
        <path
          d="M11 55q5-3 10 1M12 60q4-4 9-2M15 51.5q-2 5 1 11"
          fill="none"
          strokeWidth="1"
          strokeLinecap="round"
          className="stroke-primary-foreground"
          opacity="0.7"
        />
      </motion.g>
    </svg>
  );
}
