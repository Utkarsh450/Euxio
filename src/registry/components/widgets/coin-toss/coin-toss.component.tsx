import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { duration, ease } from '@/registry/core/motion';
import { playSound } from '@/registry/core/sound';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createToss } from './coin-toss.engine';
import { TossFace } from './coin-toss.face';
import { coinTossStyles as styles } from './coin-toss.styles';
import type { CoinTossProps } from './coin-toss.types';

const inDollars = (amount: number) => `$${amount}`;
/** Milliseconds until the next coin. */
const NEXT = 900;

/** Paying a friend, as it should feel: you flick a coin, and they catch it. */
export function CoinToss({
  people,
  amount,
  format = inDollars,
  onSend,
  label = 'Send money',
  className,
  ...props
}: CoinTossProps) {
  const host = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const { status, error, run } = useAsyncAction();
  const [last, setLast] = useState<string | null>(null);
  const [got, setGot] = useState<Readonly<Record<string, number>>>({});
  const isBusy = status === 'pending';
  const words = format(amount);

  async function send(id: string) {
    const person = people.find((one) => one.id === id);
    if (!person) return;
    clearTimeout(timer.current);
    setLast(id);
    const { ok } = await run((signal) => onSend({ person, amount, signal }));
    if (!ok) {
      toss.current?.spit(id);
      return;
    }
    playSound('success');
    setGot((now) => ({ ...now, [id]: (now[id] ?? 0) + amount }));
    timer.current = window.setTimeout(() => {
      setLast(null);
      toss.current?.fresh();
    }, NEXT);
  }
  const toss = useStage(host, createToss, { words, isBusy, onCaught: (id) => void send(id) });
  useEffect(() => {
    const waiting = timer;
    return () => clearTimeout(waiting.current);
  }, [timer]);

  const name = people.find(({ id }) => id === last)?.name;
  const said = {
    idle: 'Flick the coin at someone',
    pending: `Sending ${words} to ${name}`,
    success: last ? `${name} got ${words}` : 'Flick the coin at someone',
    error: error ?? '',
  }[status];

  return (
    <section aria-label={label} {...props} className={cn(styles.root, className)}>
      <style href="coin-toss" precedence="component">
        {`@keyframes coin-blink{0%,95%,100%{scale:1 1}97.5%{scale:1 .08}}@keyframes coin-chew{50%{transform:translateY(3px) scaleX(1.25)}}`}
      </style>
      <div ref={host} className="absolute inset-0">
        <div className={styles.people}>
          {people.map((person, index) => {
            const middle = (people.length - 1) / 2;
            const isLast = person.id === last;
            const sum = got[person.id];
            return (
              <div
                key={person.id}
                style={{ marginTop: Math.abs(index - middle) ** 2 * 16 }}
                className="max-w-24 min-w-0 flex-1"
              >
                <TossFace
                  person={person}
                  mood={
                    isLast && isBusy ? 'chews' : isLast && status === 'success' ? 'happy' : 'waits'
                  }
                  got={sum ? format(sum) : null}
                  label={`Send ${words} to ${person.name}`}
                  isBusy={isBusy}
                  onPress={() => {
                    if (isBusy) return;
                    const isThrown = toss.current?.throwTo(person.id);
                    // Without a picture of the coin, a press is enough.
                    if (!isThrown && !host.current?.querySelector('canvas')) void send(person.id);
                  }}
                />
              </div>
            );
          })}
        </div>
        <div aria-hidden data-grip="" className={styles.grip} />
      </div>
      <div className={styles.words}>
        <AnimatePresence initial={false}>
          <motion.output
            key={said}
            role={status === 'error' ? 'alert' : undefined}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: duration.reveal, ease: ease.arrive }}
            className={cn(styles.word, status === 'error' && styles.error)}
          >
            {said}
          </motion.output>
        </AnimatePresence>
      </div>
    </section>
  );
}
