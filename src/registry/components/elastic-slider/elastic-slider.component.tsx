import { motion, useTransform } from 'motion/react';
import { useRef } from 'react';
import { cn } from '@/registry/core/utils';
import { useElasticSlider } from './elastic-slider.hook';
import { elasticSliderStyles as styles } from './elastic-slider.styles';
import type { ElasticSliderProps } from './elastic-slider.types';

export function ElasticSlider({
  label,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  start,
  end,
  formatValue = String,
  disabled = false,
  className,
  ...props
}: ElasticSliderProps) {
  const bar = useRef<HTMLDivElement>(null);
  const slider = useElasticSlider({ bar, value, onValueChange, min, max, step, disabled });
  const { pull, swell } = slider;
  const originX = useTransform(pull, (now) => (now < 0 ? 1 : 0));
  const scaleX = useTransform(pull, (now) => 1 + Math.abs(now) / (bar.current?.offsetWidth || 1));
  // Thicker while held, thinner while stretched, like real rubber.
  const scaleY = useTransform(() => 1 + swell.get() * 0.7 - Math.abs(pull.get()) / 70);
  const startX = useTransform(pull, (now) => Math.min(0, now));
  const endX = useTransform(pull, (now) => Math.max(0, now));
  const text = formatValue(value);

  return (
    <div
      {...props}
      className={cn('group/slider', styles.root, disabled && styles.disabled, className)}
    >
      {/* A real slider, so keys and screen readers work without extra code. */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={label}
        aria-valuetext={text}
        onChange={(event) => onValueChange(event.target.valueAsNumber)}
        className="sr-only"
      />
      <div aria-hidden className={styles.head}>
        <span>{label}</span>
        <span className={styles.value}>{text}</span>
      </div>
      <div aria-hidden className={styles.row}>
        {start && (
          <motion.span style={{ x: startX }} className={styles.icon}>
            {start}
          </motion.span>
        )}
        <div
          ref={bar}
          data-slider-area=""
          onPointerDown={slider.grab}
          onPointerMove={slider.move}
          onPointerUp={slider.letGo}
          onPointerCancel={slider.letGo}
          className={styles.area}
        >
          <motion.div data-slider-bar="" style={{ originX, scaleX, scaleY }} className={styles.bar}>
            <motion.div
              data-slider-fill=""
              style={{ width: slider.fill }}
              className={styles.fill}
            />
          </motion.div>
        </div>
        {end && (
          <motion.span style={{ x: endX }} className={styles.icon}>
            {end}
          </motion.span>
        )}
      </div>
    </div>
  );
}
