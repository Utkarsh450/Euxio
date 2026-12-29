import { motion, useReducedMotion } from 'motion/react';
import type { Ref } from 'react';
import { instant } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { seat, voice } from './huddle.motion';
import { firstLetter } from './huddle.people';
import { huddleStyles as styles } from './huddle.styles';
import type { HuddlePerson } from './huddle.types';

interface HuddleSeatProps {
  person: HuddlePerson;
  talking?: boolean;
  muted?: boolean;
  ref?: Ref<HTMLLIElement>;
}

/** One circle in the room, with bars and a soft ring while this person talks. */
export function HuddleSeat({ person, talking = false, muted = false, ref }: HuddleSeatProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.li
      ref={ref}
      {...seat}
      {...(reducedMotion && { transition: instant })}
      className={styles.seat}
    >
      <span className={styles.person}>
        <span aria-hidden className={styles.orb}>
          {talking && !reducedMotion && (
            <motion.span
              className={styles.ring}
              initial={{ scale: 1, opacity: 0 }}
              animate={{ scale: [1, 1.22], opacity: [0.7, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
            />
          )}
          <span className={cn(styles.face, (talking || muted) && styles.dimmed)}>
            {person.avatar ?? <span className={styles.letter}>{firstLetter(person.name)}</span>}
          </span>
          <span className={cn(styles.voice, !talking && styles.silent)}>
            {voice.map(({ scaleY, duration }) => (
              <motion.span
                key={duration}
                className={styles.voiceBar}
                initial={false}
                animate={{ scaleY: talking && !reducedMotion ? [...scaleY] : 0.6 }}
                transition={
                  talking && !reducedMotion
                    ? { duration, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.2 }
                }
              />
            ))}
          </span>
        </span>
        <span className={cn(styles.name, talking && styles.talking)}>
          {person.name}
          {muted && <span className="sr-only">, muted</span>}
        </span>
      </span>
    </motion.li>
  );
}
