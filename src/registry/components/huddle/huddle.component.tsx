import { LoaderCircle, Mic, MicOff } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId } from 'react';
import { instant } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { HuddleOptions } from './huddle-options.component';
import { HuddleSeat } from './huddle-person.component';
import { useHuddle } from './huddle.hook';
import { key, label } from './huddle.motion';
import { seatPeople, speakingText } from './huddle.people';
import { huddleStyles as styles } from './huddle.styles';
import type { HuddleProps } from './huddle.types';

const mainLabel = { out: 'Join huddle', joining: 'Joining', in: 'Leave' } as const;

/** A voice room. Join, and the others make space for you. */
export function Huddle({
  title = 'Huddle',
  people,
  you,
  speaking = [],
  onJoin,
  onLeave,
  onMutedChange,
  options = [],
  className,
  ...props
}: HuddleProps) {
  const { room, error, muted, toggleMuted, press } = useHuddle({
    ...(onJoin && { onJoin }),
    ...(onLeave && { onLeave }),
    ...(onMutedChange && { onMutedChange }),
  });
  const titleId = useId();
  const still = useReducedMotion() ? { transition: instant } : {};
  const joined = room === 'in';
  const { seated, others } = seatPeople(people, joined);
  const MicIcon = muted ? MicOff : Mic;

  return (
    <section {...props} aria-labelledby={titleId} className={cn(styles.root, className)}>
      <p id={titleId} className={styles.title}>
        {title}
      </p>
      <ul aria-label="In the room" className={styles.room}>
        <AnimatePresence initial={false}>
          {seated.map((person) => (
            <HuddleSeat
              key={`person-${person.id}`}
              person={person}
              talking={speaking.includes(person.id)}
            />
          ))}
          {others > 0 && (
            <HuddleSeat
              key="others"
              person={{ id: 'others', name: 'others', avatar: <Others count={others} /> }}
            />
          )}
          {joined && (
            <HuddleSeat
              key="you"
              person={you}
              muted={muted}
              talking={!muted && speaking.includes(you.id)}
            />
          )}
        </AnimatePresence>
      </ul>
      <div className={styles.keys}>
        <AnimatePresence initial={false}>
          {joined && (
            <motion.div key="mute" {...key} {...still} className={styles.keySlot}>
              <button
                type="button"
                aria-label="Mute"
                aria-pressed={muted}
                onClick={toggleMuted}
                className={styles.key}
              >
                <MicIcon aria-hidden className={styles.icon} />
              </button>
            </motion.div>
          )}
          {joined && options.length > 0 && (
            <motion.div key="more" {...key} {...still} className={styles.keySlot}>
              <HuddleOptions options={options} />
            </motion.div>
          )}
        </AnimatePresence>
        {/* The same button all along, so it changes shape and never loses the focus. */}
        <button
          type="button"
          aria-label={room === 'joining' ? 'Cancel joining' : mainLabel[room]}
          onClick={press}
          className={cn(styles.main, joined && styles.leave)}
        >
          <AnimatePresence initial={false}>
            <motion.span key={room} {...label} {...still} className={styles.label}>
              {room === 'joining' && <LoaderCircle aria-hidden className={styles.spinner} />}
              {mainLabel[room]}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <output className="sr-only">
        {room === 'joining' && 'Joining'}
        {joined && `You joined. ${people.length + 1} people in the room`}
      </output>
      <span className="sr-only">{speakingText([...people, you], speaking)}</span>
    </section>
  );
}

function Others({ count }: { count: number }) {
  return <span className={styles.letter}>+{count}</span>;
}
