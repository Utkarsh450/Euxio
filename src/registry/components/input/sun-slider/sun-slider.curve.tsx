import { useId } from 'react';
import { DAY, sunHeight } from './sun-slider.day';
import { sunSliderStyles as styles } from './sun-slider.styles';

const WIDE = 368;
const TOP = 16;
/** From the highest place of the sun to the lowest one. */
const TALL = 92;
/** Half of the handle of a slider, which stops that far before both ends. */
const INSET = 8;
const hours = Array.from({ length: 25 }, (_, hour) => hour);
const xAt = (minutes: number) => INSET + (minutes / DAY) * (WIDE - INSET * 2);

interface CurveProps {
  minutes: number;
  sunrise: number;
  sunset: number;
}

/** The way of the sun through one day. Above the line it is light, below it is dark. */
export function Curve({ minutes, sunrise, sunset }: CurveProps) {
  const id = useId();
  // A short day is a low hill over a deep night. Both always fit.
  const high = (TALL * (sunset - sunrise)) / DAY;
  const horizon = TOP + high;
  const yAt = (at: number) => horizon - sunHeight(at, sunrise, sunset) * high;
  const path = Array.from({ length: 145 }, (_, index) => {
    const at = index * 10;
    return `${index === 0 ? 'M' : 'L'}${xAt(at).toFixed(1)} ${yAt(Math.min(at, DAY - 0.01)).toFixed(1)}`;
  }).join('');
  const [x, y] = [xAt(minutes), yAt(minutes)];
  const isDay = y <= horizon;
  return (
    <svg aria-hidden viewBox={`0 0 ${WIDE} 132`} className={styles.curve}>
      <defs>
        <clipPath id={`${id}-day`}>
          <rect width={WIDE} height={horizon} />
        </clipPath>
        <clipPath id={`${id}-past`}>
          <rect width={x} height={horizon} />
        </clipPath>
        <clipPath id={`${id}-night`}>
          <rect y={horizon} width={WIDE} height="132" />
        </clipPath>
      </defs>
      <path d={path} clipPath={`url(#${id}-past)`} className={styles.light} />
      <line x1={INSET} x2={WIDE - INSET} y1={horizon} y2={horizon} className={styles.horizon} />
      <path d={path} clipPath={`url(#${id}-night)`} className={styles.night} />
      <path d={path} clipPath={`url(#${id}-day)`} className={styles.day} />
      {hours.map((hour) => (
        <line
          key={hour}
          x1={xAt(hour * 60)}
          x2={xAt(hour * 60)}
          y1={hour % 6 === 0 ? 121 : 125}
          y2="130"
          className={styles.tick}
        />
      ))}
      <line x1={x} x2={x} y1={y} y2="130" className={styles.plumb} />
      <circle cx={x} cy={y} r="11.5" className={styles.gap} />
      <circle cx={x} cy={y} r="8" data-day={isDay ? '' : undefined} className={styles.sun} />
    </svg>
  );
}
