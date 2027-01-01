import { PhoneIcon } from '@phosphor-icons/react/dist/csr/Phone';
import { PhoneXIcon } from '@phosphor-icons/react/dist/csr/PhoneX';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { cn } from '@/registry/core/utils';
import { clockText, Widget } from '@/registry/core/widget';
import { lineOf, type CallState } from './incoming-call.logic';
import { incomingCallStyles as styles } from './incoming-call.styles';
import type { IncomingCallProps } from './incoming-call.types';
import { playSound } from '@/registry/core/sound';

const button = {
  initial: { scale: 0, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0, opacity: 0 },
  whileTap: { scale: 0.9 },
} as const;

export function IncomingCall({
  name,
  photo,
  kind,
  onAnswer,
  onEnd,
  tone = 'ink',
  className,
  ...props
}: IncomingCallProps) {
  const [state, setState] = useState<CallState>('ringing');
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (state !== 'talking') return undefined;
    const clock = setInterval(() => setSeconds((now) => now + 1), 1000);
    return () => clearInterval(clock);
  }, [state]);

  return (
    <Widget
      {...props}
      tone={tone}
      shape="pill"
      aria-label={`${kind} with ${name}`}
      className={cn(styles.root, className)}
    >
      <div className={styles.photo}>
        {state === 'ringing' && (
          <motion.span
            aria-hidden
            animate={{ scale: [1, 1.22], opacity: [0.9, 0] }}
            transition={{ duration: 1.3, ease: 'easeOut', repeat: Infinity }}
            className={styles.wave}
          />
        )}
        <img src={photo} alt="" loading="lazy" width={56} height={56} className={styles.picture} />
      </div>
      <div className={styles.words}>
        <p className={styles.line}>{lineOf(state, kind, clockText(seconds))}</p>
        <p className={styles.name}>{name}</p>
      </div>
      <div className={styles.buttons}>
        <AnimatePresence initial={false} mode="popLayout">
          {state === 'ended' && (
            <motion.button
              key="again"
              {...button}
              type="button"
              onClick={() => {
                setSeconds(0);
                setState('ringing');
              }}
              className={styles.again}
            >
              Call back
            </motion.button>
          )}
          {state !== 'ended' && (
            <motion.button
              key="end"
              layout="position"
              {...button}
              type="button"
              aria-label={state === 'ringing' ? 'Reject call' : 'Hang up'}
              onClick={() => {
                playSound('remove');
                setState('ended');
                onEnd?.(seconds);
              }}
              className={cn(styles.button, styles.end)}
            >
              <PhoneXIcon aria-hidden weight="fill" className="size-6.5" />
            </motion.button>
          )}
          {state === 'ringing' && (
            <motion.button
              key="answer"
              {...button}
              type="button"
              aria-label="Answer"
              onClick={() => {
                playSound('success');
                setState('talking');
                onAnswer?.();
              }}
              className={cn(styles.button, styles.answer)}
            >
              <motion.span
                aria-hidden
                animate={{ rotate: [0, -14, 12, -10, 8, 0] }}
                transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 1.1 }}
              >
                <PhoneIcon weight="fill" className="size-6.5" />
              </motion.span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <output className="sr-only">{state === 'ended' ? 'Call ended' : ''}</output>
    </Widget>
  );
}
