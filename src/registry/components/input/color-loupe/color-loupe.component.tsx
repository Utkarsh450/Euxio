import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { capturePointer } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { cn } from '@/registry/core/utils';
import { useLoupe } from './color-loupe.hook';
import { keepColor } from './color-loupe.logic';
import { Panel } from './color-loupe.panel';
import { colorLoupeStyles as styles } from './color-loupe.styles';
import type { ColorLoupeProps } from './color-loupe.types';

/** Twice as sharp as it is shown. */
const SHARP = 240;

/** Point at a picture to see its pixels, and click to keep a color. */
export function ColorLoupe({
  src,
  alt,
  ratio,
  colors,
  onColorsChange,
  max = 5,
  pixels: wanted = 11,
  defaultFormat = 'hex',
  className,
  ...props
}: ColorLoupeProps) {
  // An odd number, so one pixel is exactly in the middle.
  const across = Math.max(3, Math.round((wanted - 1) / 2) * 2 + 1);
  const loupe = useLoupe(src, across, ratio);
  const [shown, setShown] = useState<'no' | 'on' | 'above'>('no');
  const pressed = useRef(false);
  const still = useReducedMotion() ?? false;
  const help = useId();
  const ready = Boolean(loupe.pixels);

  function keep() {
    if (!loupe.color) return;
    onColorsChange(keepColor(colors, loupe.color, max));
    playSound('pop');
  }

  return (
    <section {...props} aria-label={`Colors of ${alt}`} className={cn(styles.root, className)}>
      <button
        ref={loupe.surface}
        type="button"
        aria-label={`Pick a color from: ${alt}`}
        aria-describedby={help}
        aria-disabled={!ready}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setShown('on');
        }}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          pressed.current = true;
          capturePointer(event.currentTarget, event.pointerId);
          setShown(event.pointerType === 'mouse' ? 'on' : 'above');
          loupe.lookAt(event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse' || pressed.current)
            loupe.lookAt(event.clientX, event.clientY);
        }}
        onPointerUp={(event) => {
          if (!pressed.current) return;
          pressed.current = false;
          keep();
          if (event.pointerType !== 'mouse') setShown('no');
        }}
        onPointerCancel={() => {
          pressed.current = false;
          setShown('no');
        }}
        onPointerLeave={() => {
          if (!pressed.current) setShown('no');
        }}
        onFocus={(event) => {
          if (!event.currentTarget.matches(':focus-visible')) return;
          setShown('on');
          loupe.lookAgain();
        }}
        onBlur={() => setShown('no')}
        onKeyDown={(event) => {
          if (!loupe.step(event.key, event.shiftKey)) return;
          event.preventDefault();
          setShown('on');
        }}
        onClick={(event) => {
          // A pointer has kept its color already. This is Enter or Space.
          if (event.detail === 0) keep();
        }}
        className={styles.surface}
      >
        <img
          src={src}
          alt=""
          draggable={false}
          decoding="async"
          style={{ aspectRatio: ratio }}
          className={styles.picture}
        />
        <motion.span aria-hidden style={{ x: loupe.x, y: loupe.y }} className={styles.loupe}>
          <AnimatePresence>
            {shown !== 'no' && ready && (
              <motion.span
                key="lens"
                initial={{ scale: still ? 1 : 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: still ? 1 : 0.5, opacity: 0 }}
                transition={still ? instant : { ...spring, visualDuration: 0.18 }}
                className={cn(styles.lens, shown === 'above' && styles.lensAbove)}
              >
                <canvas ref={loupe.showOn} width={SHARP} height={SHARP} className={styles.pixels} />
                <span className={styles.value}>{loupe.color}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.span>
      </button>
      <span id={help} className="sr-only">
        Arrow keys move the loupe, with Shift ten pixels. Enter keeps the color.
      </span>
      <span aria-live="polite" className="sr-only">
        {shown === 'on' && loupe.color}
      </span>
      {loupe.pixels === null ? (
        <div role="alert" className={cn(styles.panel, styles.problem)}>
          The colors of this picture can’t be read.
        </div>
      ) : (
        <Panel colors={colors} defaultFormat={defaultFormat} />
      )}
    </section>
  );
}
