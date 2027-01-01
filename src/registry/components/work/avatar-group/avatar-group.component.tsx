import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { useId, useRef, useState } from 'react';
import { useDismiss } from '@/registry/core/dismiss';
import { instant, spring, springy } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { AvatarFace } from './avatar-group.face';
import { middleOf, MOST_FLYING, placeFor, splitPeople } from './avatar-group.places';
import { avatarGroupStyles as styles } from './avatar-group.styles';
import type { AvatarGroupProps } from './avatar-group.types';

export function AvatarGroup({
  people,
  label = 'People',
  max = 4,
  className,
  ...props
}: AvatarGroupProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [pointed, setPointed] = useState<number | null>(null);
  /** The tip keeps its last name and place while it fades out. */
  const [lastPointed, setLastPointed] = useState(0);
  const reducedMotion = useReducedMotion();
  const { shown, rest } = splitPeople(people, max);
  const flies = people.length <= MOST_FLYING;
  const lively = reducedMotion ? instant : springy;
  const lifted = open ? null : pointed;

  useDismiss(open, root, (reason) => {
    setOpen(false);
    if (reason === 'escape') trigger.current?.focus();
  });

  function point(index: number) {
    setPointed(index);
    setLastPointed(index);
  }

  return (
    <MotionConfig transition={reducedMotion ? instant : spring}>
      <div {...props} ref={root} className={cn(styles.root, className)}>
        <button
          ref={trigger}
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            setPointed(null);
            setOpen(!open);
          }}
          onPointerLeave={() => setPointed(null)}
          className={styles.trigger}
        >
          {shown.map((person, index) => (
            <motion.span
              key={person.id}
              initial={false}
              animate={placeFor(index, lifted)}
              transition={lively}
              style={{ zIndex: index === lifted ? 1 : 0 }}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') point(index);
              }}
              className={styles.slot}
            >
              {!(open && flies) && (
                <AvatarFace person={person} flightId={flies ? `${id}${person.id}` : undefined} />
              )}
            </motion.span>
          ))}
          {rest > 0 && (
            <motion.span
              initial={false}
              animate={{ x: lifted === null ? 0 : 7 }}
              transition={lively}
              aria-hidden
              onPointerEnter={() => setPointed(null)}
              className={styles.more}
            >
              +{rest}
            </motion.span>
          )}
          <span className="sr-only">
            {label}: {people.map(({ name }) => name).join(', ')}
          </span>
        </button>

        <motion.span
          aria-hidden
          initial={false}
          animate={{
            x: middleOf(lastPointed),
            y: lifted === null ? 6 : 0,
            opacity: lifted === null ? 0 : 1,
          }}
          className={styles.tip}
        >
          <span className={styles.tipText}>{shown[lastPointed]?.name}</span>
        </motion.span>

        <motion.div
          id={id}
          inert={!open}
          initial={false}
          animate={
            open
              ? { x: '-50%', y: 0, opacity: 1, visibility: 'visible' }
              : { x: '-50%', y: -8, opacity: 0, transitionEnd: { visibility: 'hidden' } }
          }
          className={cn(styles.panel, !flies && styles.long)}
        >
          <ul aria-label={label}>
            {people.map((person, index) => (
              <li key={person.id} className={styles.person}>
                <span className={styles.place}>
                  {(open || !flies || index >= shown.length) && (
                    <AvatarFace
                      person={person}
                      flightId={flies && index < shown.length ? `${id}${person.id}` : undefined}
                    />
                  )}
                </span>
                <span>
                  <span className={styles.name}>{person.name}</span>
                  {person.detail && <span className={styles.detail}>{person.detail}</span>}
                </span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
