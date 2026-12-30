import { ArrowUpRight } from 'lucide-react';
import type { Author } from '@/shared/config/author.config';
import { authorCardStyles as styles } from './author-card.styles';

const initials = (name: string) =>
  name
    .split(' ')
    .map((word) => word.slice(0, 1))
    .join('')
    .slice(0, 2);

/** Who made this: a small picture, the name, and what they do. That leads to their work. */
export function AuthorCard({ name, role, portfolio, photo }: Author) {
  return (
    <section aria-label={`Made by ${name}`} className={styles.root}>
      <span aria-hidden className={styles.photo}>
        {photo ? (
          <img
            src={photo}
            alt=""
            width={40}
            height={40}
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          initials(name)
        )}
      </span>
      <div>
        <p className={styles.name}>{name}</p>
        <a
          href={portfolio}
          target="_blank"
          rel="noreferrer"
          aria-label={`${role}, portfolio (opens in a new tab)`}
          className={styles.role}
        >
          {role}
          <ArrowUpRight aria-hidden className={styles.arrow} />
        </a>
      </div>
    </section>
  );
}
