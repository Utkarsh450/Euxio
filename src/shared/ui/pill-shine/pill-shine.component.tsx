import { pillShineStyles as styles } from './pill-shine.styles';

/** The face of a `chrome-pill`, with colored light that keeps running around it and glows just outside it. */
export function PillShine() {
  return (
    <>
      <span aria-hidden className={styles.glow}>
        <span className={styles.glowEdge}>
          <span className={styles.glowLight} />
        </span>
      </span>
      <span aria-hidden className={styles.rim}>
        <span className={styles.rimLight} />
      </span>
      <span aria-hidden className={styles.face} />
    </>
  );
}
