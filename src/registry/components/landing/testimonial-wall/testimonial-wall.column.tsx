import { useDrift } from './testimonial-wall.hook';
import { testimonialWallStyles as styles } from './testimonial-wall.styles';
import type { Testimonial } from './testimonial-wall.types';

function Card({ words, name, about, picture }: Testimonial) {
  return (
    <figure className={styles.card}>
      <blockquote className={styles.words}>{words}</blockquote>
      <figcaption className={styles.person}>
        <span aria-hidden className={styles.picture}>
          {picture ? (
            <img src={picture} alt="" loading="lazy" className="size-full object-cover" />
          ) : (
            name.slice(0, 1)
          )}
        </span>
        <span className="min-w-0">
          <span className={styles.name}>{name}</span>
          {about && <span className={styles.about}>{about}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

interface WallColumnProps {
  items: readonly Testimonial[];
  speed: number;
  up: boolean;
  runs: boolean;
  still: boolean;
}

/** The copies only fill the view, so nobody hears or reaches them twice. */
export function WallColumn({ items, speed, up, runs, still }: WallColumnProps) {
  const { track, set, copies } = useDrift(speed, up, runs, !still);
  const cards = items.map((item) => (
    <li key={item.id}>
      <Card {...item} />
    </li>
  ));
  return (
    <div className={styles.column}>
      <div ref={track} className={still ? undefined : styles.track}>
        <ul ref={set} className={styles.set}>
          {cards}
        </ul>
        {!still &&
          Array.from({ length: copies - 1 }, (_, copy) => (
            <ul key={copy} aria-hidden inert className={styles.set}>
              {cards}
            </ul>
          ))}
      </div>
    </div>
  );
}
