import { ShieldCheck } from 'lucide-react';
import { motion, useAnimate, useReducedMotion } from 'motion/react';
import { useEffect, useId, useMemo } from 'react';
import { encode } from 'uqr';
import { Action } from '@/registry/core/agent-action';
import { agentCard } from '@/registry/core/agent-status';
import { useCanvasEngine } from '@/registry/core/canvas-engine';
import { useCopy } from '@/registry/core/copy';
import { instant, shake, spring, springy } from '@/registry/core/motion';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { Code } from './two-factor.code';
import { createStones } from './two-factor.engine';
import { useTwoFactor } from './two-factor.hook';
import { DIGITS, frameOf, keyOf, stageHeight, stonesOf, TILE } from './two-factor.layout';
import { frameLooks, twoFactorStyles as styles } from './two-factor.styles';
import type { TwoFactorProps } from './two-factor.types';

const texts = {
  scan: { title: 'Scan with your phone', text: 'Any authenticator app will do' },
  code: { title: 'Enter the 6-digit code', text: 'From your authenticator app' },
  on: { title: 'You’re all set', text: 'We’ll ask for a code when you log in' },
} as const;
const copyWords = { idle: 'Copy', copied: 'Copied', failed: 'Try again' } as const;

/** Turns two-factor login on. The QR code falls apart into the boxes for the digits. */
export function TwoFactor({
  setupUrl,
  onVerify,
  on,
  defaultOn = false,
  onOnChange,
  className,
  ...props
}: TwoFactorProps) {
  const id = useId();
  const still = useReducedMotion() ?? false;
  const flow = useTwoFactor({ on, defaultOn, onOnChange, onVerify });
  const { step, code, checking, wrong } = flow;
  const key = keyOf(setupUrl);
  const { state: copied, copy } = useCopy();

  const drawn = useMemo(() => stonesOf(encode(setupUrl, { ecc: 'M', border: 0 }).data), [setupUrl]);
  const settings = useMemo(() => ({ ...drawn, folded: step !== 'scan' }), [drawn, step]);
  const { host, canvas } = useCanvasEngine(createStones, settings);

  const [stage, animateStage] = useAnimate<HTMLDivElement>();
  useEffect(() => {
    if (wrong && !still) void animateStage(stage.current, { x: shake.x }, shake.transition);
  }, [wrong, still, stage, animateStage]);

  const all = checking || (wrong && code === '');
  const frame = frameOf(step, all ? 'all' : Math.min(code.length, DIGITS - 1));
  const look = step !== 'code' ? step : checking ? 'checking' : wrong ? 'wrong' : 'code';
  const { title, text } = texts[step];
  return (
    <section
      {...props}
      aria-labelledby={`${id}title`}
      className={cn(agentCard, styles.root, className)}
    >
      <p
        ref={flow.title}
        id={`${id}title`}
        tabIndex={-1}
        className={cn(styles.title, 'outline-none')}
      >
        <TextSwap id={title}>{title}</TextSwap>
      </p>
      <output id={`${id}text`} className={cn(styles.text, flow.error && styles.wrong)}>
        <TextSwap id={flow.error ?? text}>{flow.error ?? (checking ? 'Checking' : text)}</TextSwap>
      </output>
      <div className={styles.room}>
        <motion.div
          initial={false}
          animate={{ height: stageHeight(step) }}
          transition={still ? instant : { ...spring, visualDuration: 0.5 }}
          className={styles.stage}
        >
          <div ref={stage}>
            <svg
              role="img"
              aria-label="QR code for your authenticator app"
              aria-hidden={step !== 'scan'}
              style={{ left: TILE.x, top: TILE.y, width: TILE.size, height: stageHeight(step) }}
              className={cn(styles.tile, step !== 'scan' && 'opacity-0')}
            />
            <Code
              ref={flow.field}
              code={code}
              shown={step === 'code'}
              wrong={wrong}
              checking={checking}
              describedBy={`${id}text`}
              onType={(typed) => void flow.type(typed)}
            />
            <div ref={host} aria-hidden className={styles.stones}>
              <canvas ref={canvas} className={styles.canvas} />
            </div>
            <motion.div
              aria-hidden
              data-frame={look}
              initial={false}
              animate={frame}
              transition={still ? instant : springy}
              className={cn(styles.frame, frameLooks[look])}
            >
              {checking && !still && (
                <svg className={styles.light}>
                  <motion.rect
                    x="1"
                    y="1"
                    rx="17"
                    pathLength={100}
                    fill="none"
                    stroke="var(--foreground)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="16 84"
                    initial={{ strokeDashoffset: 100 }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{ duration: 1.1, ease: 'linear', repeat: Infinity }}
                    style={{ width: 'calc(100% - 2px)', height: 'calc(100% - 2px)' }}
                  />
                </svg>
              )}
              {step === 'on' && (
                <motion.span
                  initial={still ? false : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ ...springy, delay: 0.14 }}
                  className={styles.done}
                >
                  <ShieldCheck />
                  Two-factor is on
                </motion.span>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>
      {step === 'scan' && key && (
        <div className={styles.key}>
          <span className={styles.keyText}>{key}</span>
          <Action
            look="quiet"
            label={`${copyWords[copied]} the key, if you can’t scan`}
            onClick={() => void copy(key.replaceAll(' ', ''))}
          >
            {copyWords[copied]}
          </Action>
        </div>
      )}
      <div className={styles.buttons}>
        {step === 'scan' && (
          <Action look="approve" onClick={flow.start}>
            I scanned it
          </Action>
        )}
        {step === 'code' && (
          <Action look="outline" onClick={flow.back}>
            Back
          </Action>
        )}
        {step === 'on' && (
          <Action look="outline" onClick={flow.turnOff}>
            Turn off
          </Action>
        )}
      </div>
    </section>
  );
}
