import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { nextLetter } from './split-flap.letters';

const half =
  'absolute inset-x-0 flex h-1/2 justify-center overflow-hidden bg-[#1d1e22] text-[#f6f2e6] backface-hidden';
const top = `${half} top-0 items-end rounded-t-[0.14em] border-b border-black/60`;
const bottom = `${half} bottom-0 items-start rounded-b-[0.14em] bg-[#24252a]`;

/** Each half shows its half of the same letter. */
const Letter = ({ children, low = false }: { children: string; low?: boolean }) => (
  <span className={low ? '-translate-y-1/2 leading-[1.7]' : 'translate-y-1/2 leading-[1.7]'}>
    {children}
  </span>
);

/** One letter. The upper flap falls with the old one, and lands as the lower half of the new one. */
export function Cell({ goal, pace, delay }: { goal: string; pace: number; delay: number }) {
  const [shown, setShown] = useState({ now: goal, before: goal, flips: 0 });
  const { now, before, flips } = shown;
  const starts = flips === 0;

  useEffect(() => {
    if (now === goal) return undefined;
    const timer = setTimeout(
      () =>
        setShown((last) => ({
          now: nextLetter(last.now, goal),
          before: last.now,
          flips: last.flips + 1,
        })),
      (pace + (starts || before === now ? delay : 0)) * 1000,
    );
    return () => clearTimeout(timer);
  }, [now, goal, before, pace, delay, starts]);

  return (
    <span className="relative inline-block h-[1.7em] w-[1.12em] perspective-[6em]">
      <span className={top}>
        <Letter>{now}</Letter>
      </span>
      <span className={bottom}>
        <Letter low>{before}</Letter>
      </span>
      {flips > 0 && (
        <span key={flips} className="contents">
          <motion.span
            initial={{ rotateX: 0 }}
            animate={{ rotateX: -90 }}
            transition={{ duration: pace / 2, ease: 'easeIn' }}
            className={`${top} z-1 origin-bottom`}
          >
            <Letter>{before}</Letter>
          </motion.span>
          <motion.span
            initial={{ rotateX: 90 }}
            animate={{ rotateX: 0 }}
            transition={{ duration: pace / 2, delay: pace / 2, ease: 'easeOut' }}
            className={`${bottom} z-1 origin-top`}
          >
            <Letter low>{now}</Letter>
          </motion.span>
        </span>
      )}
    </span>
  );
}
