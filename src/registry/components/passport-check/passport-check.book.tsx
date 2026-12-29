import { Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { instant, spring, springy } from '@/registry/core/motion';
import { machineLines } from './passport-check.lines';
import { passportCheckStyles as styles } from './passport-check.styles';
import type { PassportPerson } from './passport-check.types';

/** Slower than a button, because a book has weight. */
const opening = { type: 'spring', bounce: 0.12, visualDuration: 0.75 } as const;
const petals = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

function Emblem() {
  return (
    <svg viewBox="0 0 60 60" fill="none" stroke="currentColor" className={styles.emblem}>
      <circle cx="30" cy="30" r="27" strokeWidth="1.4" />
      <circle cx="30" cy="30" r="6" strokeWidth="1.6" />
      {petals.map((turn) => (
        <ellipse
          key={turn}
          cx="30"
          cy="16"
          rx="3.2"
          ry="7"
          strokeWidth="1.3"
          transform={`rotate(${turn} 30 30)`}
        />
      ))}
    </svg>
  );
}

function Portrait() {
  return (
    <svg viewBox="0 0 52 68" className={styles.photo}>
      <path d="M12 34C10 14 18 8 26 8s16 6 14 26l1 14H11Z" fill="#2c2523" />
      <path d="M4 68c1-14 10-18 22-18s21 4 22 18Z" fill="#39506b" />
      <path d="M21 42h10v10a5 5 0 0 1-10 0Z" fill="#e2b093" />
      <ellipse cx="26" cy="31" rx="10" ry="13" fill="#f0c4a8" />
      <path d="M15 30c0-10 6-14 11-14s11 4 11 14c-4-3-6-7-7-9-3 4-9 7-15 9Z" fill="#2c2523" />
    </svg>
  );
}

const Field = ({ name, value }: { name: string; value: string }) => (
  <span className="min-w-0">
    <span className={styles.name}>{name}</span>
    <span className={styles.value}>{value}</span>
  </span>
);

interface BookProps {
  person: PassportPerson;
  open: boolean;
  reading: boolean;
  sealed: boolean;
  still: boolean;
}

/** The passport itself. Everything on it is only to look at. */
export function Book({ person, open, reading, sealed, still }: BookProps) {
  const turn = still ? instant : opening;
  return (
    <div aria-hidden className={styles.view}>
      <motion.div
        initial={false}
        animate={{ x: open ? '0%' : '-25%', rotateX: open ? 8 : 0 }}
        transition={turn}
        className={styles.book}
      >
        <div className={styles.page}>
          <div className={styles.data}>
            <p className={styles.head}>
              <span>{person.country}</span>
              <span>{person.number}</span>
            </p>
            <div className={styles.body}>
              {person.photo ? (
                <img src={person.photo} alt="" className={styles.photo} />
              ) : (
                <Portrait />
              )}
              <span className={styles.fields}>
                <Field name="Surname" value={person.surname} />
                <Field name="Given names" value={person.givenNames} />
                <Field name="Born" value={person.born} />
                <Field name="Expires" value={person.expires} />
              </span>
            </div>
            <p className={styles.machine}>
              {machineLines(person).map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </div>
          <AnimatePresence>
            {reading && !still && (
              <motion.span
                initial={{ y: -60, opacity: 0 }}
                animate={{ y: [-60, 190], opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  y: { duration: 1.15, ease: 'easeInOut', repeat: Infinity, repeatDelay: 0.1 },
                  opacity: { duration: 0.2 },
                }}
                className={styles.beam}
              />
            )}
          </AnimatePresence>
        </div>
        <motion.div
          initial={false}
          animate={{ rotateY: open ? -180 : 0 }}
          transition={turn}
          className={styles.cover}
        >
          <div className={styles.front}>
            <span className={styles.country}>{person.country}</span>
            <Emblem />
            <span className={styles.country}>Passport</span>
          </div>
          <div className={styles.inside} />
        </motion.div>
        <AnimatePresence>
          {sealed && (
            <motion.span
              initial={{ scale: still ? 1 : 1.9, opacity: 0, rotate: still ? 0 : -24 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ opacity: 0 }}
              transition={still ? instant : { ...springy, delay: 0.55 }}
              className={styles.seal}
            >
              <Check strokeWidth={3} className="size-5" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export const footMotion = (still: boolean) => ({
  initial: { opacity: 0, y: still ? 0 : 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: still ? 0 : -8 },
  transition: still ? instant : spring,
});
