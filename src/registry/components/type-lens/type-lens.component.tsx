import { motion, useReducedMotion } from 'motion/react';
import { useRef, useState } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { useParts } from '@/registry/core/parts';
import { cn } from '@/registry/core/utils';
import { Card } from './type-lens.card';
import { useReading } from './type-lens.hook';
import { typeLensStyles as styles } from './type-lens.styles';
import type { TypeLensProps } from './type-lens.types';

const corners = [
  '-top-1 -left-1',
  '-top-1 -right-1',
  '-bottom-1 -left-1',
  '-right-1 -bottom-1',
] as const;
/** Around the words, so the frame does not touch them. */
const AIR = 4;

/** Put it around any design. Point at a text, tap it or tab to it, and read how it is set. */
export function TypeLens({ children, label, defaultPart, className, ...props }: TypeLensProps) {
  const frame = useRef<HTMLDivElement>(null);
  const { parts } = useParts(frame, 'data-type');
  const [chosen, setChosen] = useState(defaultPart);
  const reading = useReading(frame, chosen);
  const still = useReducedMotion() ?? false;
  const box = parts.find(({ name }) => name === chosen)?.box;
  const outline = box && {
    x: box.x - AIR,
    y: box.y - AIR,
    width: box.width + AIR * 2,
    height: box.height + AIR * 2,
  };

  return (
    <section {...props} aria-label={`Type in ${label}`} className={cn(styles.root, className)}>
      <div className={styles.frame}>
        <div ref={frame}>{children}</div>
        <div className={styles.layer}>
          {outline && (
            <motion.div
              aria-hidden
              initial={false}
              animate={outline}
              transition={still ? instant : { ...spring, visualDuration: 0.2 }}
              className={styles.outline}
            >
              {corners.map((corner) => (
                <span key={corner} className={`${styles.corner} ${corner}`} />
              ))}
            </motion.div>
          )}
          {parts.map(({ name, box: { x, y, width, height } }) => (
            <button
              key={name}
              type="button"
              aria-label={`Read the type of ${name}`}
              aria-pressed={name === chosen}
              onPointerEnter={() => setChosen(name)}
              onFocus={() => setChosen(name)}
              onClick={() => setChosen(name)}
              style={{ left: x, top: y, width, height }}
              className={styles.part}
            />
          ))}
        </div>
      </div>
      {chosen !== undefined && reading ? (
        <Card name={chosen} reading={reading} />
      ) : (
        <p className={cn(styles.card, styles.empty)}>Point at a text to read its type.</p>
      )}
    </section>
  );
}
