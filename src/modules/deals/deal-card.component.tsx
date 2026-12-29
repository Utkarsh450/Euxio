import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router';
import { lastDay } from './deals.logic';
import { dealsStyles as styles } from './deals.styles';
import type { Deal } from './deals.types';

export function DealCard({ deal }: { deal: Deal }) {
  const { price, priceNote, title, text, points, picture, action, until } = deal;
  return (
    <li className={styles.card}>
      <div className={styles.picture}>
        <img
          alt=""
          src={picture}
          width={624}
          height={800}
          loading="lazy"
          decoding="async"
          className={styles.image}
        />
        <span aria-hidden className={styles.shade} />
        <p className={styles.price}>
          {price} <span className={styles.priceNote}>{priceNote}</span>
        </p>
      </div>
      <div className={styles.body}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.text}>{text}</p>
        <ul className={styles.points}>
          {points.map((point) => (
            <li key={point} className={styles.point}>
              <Check aria-hidden className={styles.check} />
              {point}
            </li>
          ))}
        </ul>
        {until && <p className={styles.until}>Until {lastDay(until)}</p>}
      </div>
      <Link to={action.to} className={styles.action}>
        {action.label}
        <ArrowRight aria-hidden className={styles.arrow} />
      </Link>
    </li>
  );
}
