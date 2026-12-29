import { cn } from '@/registry/core/utils';
import { useSmooth } from './sun-slider.hook';
import { Scene } from './sun-slider.scene';
import { DAY, timeText } from './sun-slider.sky';
import { sunSliderStyles as styles } from './sun-slider.styles';
import type { SunSliderProps } from './sun-slider.types';

/** A time of the day, chosen by moving the sun. The whole picture is one slider. */
export function SunSlider({
  label,
  value,
  onValueChange,
  sunrise = 390,
  sunset = 1170,
  step = 5,
  format = timeText,
  className,
  ...props
}: SunSliderProps) {
  const shown = useSmooth(value);
  const last = DAY - step;
  return (
    <div {...props} className={cn(styles.root, className)}>
      <Scene part={shown / last} minutes={shown} sunrise={sunrise} sunset={sunset} />
      <span aria-hidden className={styles.time}>
        {format(value)}
      </span>
      <span aria-hidden className={styles.label}>
        {label}
      </span>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={format(value)}
        min={0}
        max={last}
        step={step}
        value={value}
        onChange={(event) => onValueChange(event.target.valueAsNumber)}
        className={styles.input}
      />
    </div>
  );
}
