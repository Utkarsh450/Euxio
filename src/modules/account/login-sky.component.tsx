import { Bookmark } from 'lucide-react';
import { loginSkyStyles as styles } from './login-sky.styles';

/** Where each spark is, in percent, and its size in pixels. */
const sparks = [
  [14, 34, 2],
  [23, 62, 3],
  [31, 22, 2],
  [38, 74, 2],
  [63, 18, 3],
  [70, 66, 2],
  [78, 40, 2],
  [86, 70, 3],
] as const;

/** Warm light behind a glass tile, for the top of the login. Only to look at. */
export function LoginSky() {
  return (
    <div aria-hidden className={styles.sky}>
      <div className={styles.light} />
      <div className={styles.rays} />
      {sparks.map(([left, top, size]) => (
        <span
          key={`${left}-${top}`}
          style={{ left: `${left}%`, top: `${top}%`, width: size, height: size }}
          className={styles.spark}
        />
      ))}
      <div className={styles.tile}>
        <Bookmark className={styles.icon} />
      </div>
    </div>
  );
}
