import { motion } from 'motion/react';
import { useId } from 'react';
import { cn } from '@/registry/core/utils';
import { HexField } from './color-wheel.hex-field';
import { useColor, useWheel } from './color-wheel.hook';
import { inkOn, shadesOf, toHex, toHsv } from './color-wheel.math';
import { colorWheelStyles as styles } from './color-wheel.styles';
import type { ColorWheelProps } from './color-wheel.types';

export function ColorWheel({ label, value, onValueChange, className, ...props }: ColorWheelProps) {
  const id = useId();
  const { color, hex, change } = useColor(value, onValueChange);
  const wheel = useWheel(color, change);
  const bright = toHex({ ...color, v: 1 });

  return (
    <section {...props} aria-labelledby={id} className={cn(styles.root, className)}>
      <div className={styles.head}>
        <span id={id} className={styles.label}>
          {label}
        </span>
        <span style={{ backgroundColor: hex, color: inkOn(hex) }} className={styles.preview}>
          <HexField hex={hex} onCommit={(next) => change(toHsv(next))} />
        </span>
      </div>
      <div data-wheel="" className={styles.wheel} {...wheel.handlers}>
        <span aria-hidden style={{ opacity: 1 - color.v }} className={styles.dark} />
        <motion.span
          data-handle=""
          style={{ left: wheel.left, top: wheel.top, backgroundColor: hex }}
          className={styles.handle}
        >
          <input
            type="range"
            aria-label="Hue"
            aria-valuetext={`${Math.round(color.h)} degrees`}
            min={0}
            max={359}
            value={Math.round(color.h) % 360}
            onChange={(event) => change({ h: event.target.valueAsNumber })}
            className="sr-only"
          />
          <input
            type="range"
            aria-label="Saturation"
            aria-valuetext={`${Math.round(color.s * 100)}%`}
            min={0}
            max={100}
            value={Math.round(color.s * 100)}
            onChange={(event) => change({ s: event.target.valueAsNumber / 100 })}
            className="sr-only"
          />
        </motion.span>
      </div>
      <input
        type="range"
        aria-label="Brightness"
        aria-valuetext={`${Math.round(color.v * 100)}%`}
        min={0}
        max={100}
        value={Math.round(color.v * 100)}
        onChange={(event) => change({ v: event.target.valueAsNumber / 100 })}
        style={{ backgroundImage: `linear-gradient(to right, #000, ${bright})` }}
        className={styles.brightness}
      />
      <fieldset aria-label="Shades" className={styles.shades}>
        {shadesOf(color).map((shade, index) => (
          <button
            // oxlint-disable-next-line react/no-array-index-key -- the places stay, their colors change
            key={index}
            type="button"
            aria-label={`Use ${shade}`}
            aria-pressed={shade === hex}
            onClick={() => change({ ...toHsv(shade), h: color.h })}
            style={{ backgroundColor: shade }}
            className={styles.shade}
          />
        ))}
      </fieldset>
    </section>
  );
}
