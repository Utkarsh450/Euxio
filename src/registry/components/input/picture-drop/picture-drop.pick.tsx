import { motion } from 'motion/react';
import { useRef } from 'react';
import { springy } from '@/registry/core/motion';
import { pictureDropStyles as styles } from './picture-drop.styles';
import type { DroppedPicture } from './picture-drop.types';

interface Spot {
  clientX: number;
  clientY: number;
}

interface PickProps {
  picture: DroppedPicture;
  chosen: boolean;
  onMove: (spot: Spot) => void;
  /** With the place where it was let go, or without one after a click. */
  onChoose: (spot?: Spot) => void;
}

/** The pointer in the window. Framer Motion counts from the top of the page. */
const spotOf = (point: { x: number; y: number }): Spot => ({
  clientX: point.x - window.scrollX,
  clientY: point.y - window.scrollY,
});

/** A small picture to click, or to drag into the box. It always flies back to its place. */
export function Pick({ picture, chosen, onMove, onChoose }: PickProps) {
  const dragged = useRef(false);
  return (
    <motion.button
      type="button"
      aria-label={`Use ${picture.alt}`}
      aria-pressed={chosen}
      drag
      dragSnapToOrigin
      dragMomentum={false}
      dragTransition={{ bounceStiffness: 320, bounceDamping: 30 }}
      whileDrag={{ scale: 1.08, zIndex: 10 }}
      transition={springy}
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onDrag={(_, { point }) => onMove(spotOf(point))}
      onDragEnd={(_, { point }) => onChoose(spotOf(point))}
      onClick={() => {
        if (!dragged.current) onChoose();
        dragged.current = false;
      }}
      className={styles.pick}
    >
      <img loading="lazy" src={picture.src} alt="" draggable={false} className={styles.thumb} />
    </motion.button>
  );
}
