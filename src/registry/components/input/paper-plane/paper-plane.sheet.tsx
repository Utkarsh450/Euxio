import { motion, useTransform, type MotionValue } from 'motion/react';
import { HEIGHT, pointsAt, WIDTH, type PaperPart } from './paper-plane.folds';
import type { usePaper } from './paper-plane.motion';
import { paperPlaneStyles as styles } from './paper-plane.styles';

interface PartProps {
  part: PaperPart;
  fold: MotionValue<number>;
  className: string;
}

function Part({ part, fold, className }: PartProps) {
  return (
    <motion.polygon
      points={useTransform(fold, (now) => pointsAt(part, now))}
      className={className}
    />
  );
}

/** The drawn paper behind the form. The form itself never bends. */
export function PaperSheet({ paper }: { paper: ReturnType<typeof usePaper> }) {
  const { fold } = paper;
  // Flat, the flaps are part of the sheet. They show their back as soon as they lift.
  const flaps = useTransform(fold, [0, 0.06], [0, 1]);
  const crease = useTransform(fold, [1.2, 1.8], [0, 1]);

  return (
    <div aria-hidden>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fill="none" className={styles.trail}>
        <defs>
          <mask id="paper-plane-trail">
            <motion.path
              d="M150 116C190 128 300 90 430 -40"
              stroke="#fff"
              strokeWidth="6"
              style={{ pathLength: paper.trail }}
            />
          </mask>
        </defs>
        <motion.path
          d="M150 116C190 128 300 90 430 -40"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="1 8"
          mask="url(#paper-plane-trail)"
          style={{ opacity: paper.trailOpacity }}
        />
      </svg>
      <motion.div
        data-plane=""
        style={{
          x: paper.x,
          y: paper.y,
          rotate: paper.turn,
          scale: paper.small,
          opacity: paper.opacity,
        }}
        className={styles.plane}
      >
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={styles.paper}>
          <Part part="sheet" fold={fold} className={styles.sheet} />
          <motion.g style={{ opacity: flaps }}>
            <Part part="left" fold={fold} className={styles.flap} />
            <Part part="right" fold={fold} className={styles.flap} />
          </motion.g>
          <motion.path
            d={`M${WIDTH / 2} 0V186`}
            style={{ opacity: crease }}
            strokeWidth="2"
            className={styles.crease}
          />
        </svg>
      </motion.div>
    </div>
  );
}
