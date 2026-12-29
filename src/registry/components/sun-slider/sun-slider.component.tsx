import { cn } from '@/registry/core/utils';
import { Curve } from './sun-slider.curve';
import { DAY, lightText, timeText } from './sun-slider.day';
import { useSmooth } from './sun-slider.hook';
import { sunSliderStyles as styles } from './sun-slider.styles';
import type { SunSliderProps } from './sun-slider.types';

/** A time of the day, chosen by moving the sun along its way. The whole curve is one slider. */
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
  const light = lightText(value, sunrise, sunset);
  return (
    <div {...props} className={cn(styles.root, className)}>
      <div aria-hidden className={styles.head}>
        <div>
          <p className={styles.label}>{label}</p>
          <p className={styles.time}>{format(value)}</p>
        </div>
        <p className={styles.left}>{light}</p>
      </div>
      <div className={styles.plot}>
        <Curve minutes={shown} sunrise={sunrise} sunset={sunset} />
        <input
          type="range"
          aria-label={label}
          aria-valuetext={`${format(value)}, ${light}`}
          min={0}
          max={DAY - step}
          step={step}
          value={value}
          onChange={(event) => onValueChange(event.target.valueAsNumber)}
          className={styles.input}
        />
      </div>
      <p className={styles.foot}>
        <span>Sunrise {format(sunrise)}</span>
        <span>Sunset {format(sunset)}</span>
      </p>
    </div>
  );
}
