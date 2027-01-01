import { Star } from 'lucide-react';
import { cn } from '@/registry/core/utils';
import { flightStyles, showStyles, tearTicketStyles, trainStyles } from './tear-ticket.styles';
import type {
  JourneyTicket,
  ShowTicket,
  Ticket,
  TicketFact,
  TicketStop,
} from './tear-ticket.types';

interface FactsProps {
  facts: readonly TicketFact[];
  className: string;
  valueClass?: string;
}

export function Facts({ facts, className, valueClass = tearTicketStyles.value }: FactsProps) {
  return (
    <dl className={className}>
      {facts.map(({ label, value }) => (
        <div key={label}>
          <dt className={tearTicketStyles.label}>{label}</dt>
          <dd className={valueClass}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Flight({ company, number, from, to, duration, facts }: JourneyTicket) {
  const styles = flightStyles;
  return (
    <>
      <div className={styles.band}>
        <span>{company}</span>
        <span>{number}</span>
      </div>
      <div className={styles.main}>
        <div className={styles.route}>
          <p className={styles.code}>{from.name}</p>
          <svg aria-hidden viewBox="0 0 96 34" fill="none" className={styles.arc}>
            <path
              d="M4 30Q48 -10 92 30"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="1 5"
              strokeLinecap="round"
            />
            <circle cx="4" cy="30" r="2.5" fill="currentColor" />
            <circle cx="92" cy="30" r="2.5" fill="currentColor" />
            <path d="M58 10 41 3l3 7-3 7z" fill="currentColor" />
          </svg>
          <p className={styles.code}>{to.name}</p>
        </div>
        <div className={styles.ends}>
          <p>
            <span className={styles.time}>{from.time}</span>
            <br />
            <span className={styles.city}>{from.detail}</span>
          </p>
          <p className={cn(styles.city, 'text-center')}>{duration}</p>
          <p className="text-right">
            <span className={styles.time}>{to.time}</span>
            <br />
            <span className={styles.city}>{to.detail}</span>
          </p>
        </div>
        <Facts facts={facts} className={cn(tearTicketStyles.facts, styles.facts)} />
      </div>
    </>
  );
}

/** Fine wavy lines, like on paper that is hard to copy. */
const waves = Array.from({ length: 34 }, (_, row) => {
  const y = row * 9 - 8;
  return `M-10 ${y}q20 ${row % 2 ? 9 : -9} 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0`;
}).join('');

function Train({ company, number, from, to, duration, facts }: JourneyTicket) {
  const styles = trainStyles;
  const stop = ({ name, detail, time }: TicketStop, last: boolean) => (
    <div className={styles.stop}>
      <span aria-hidden className={cn(styles.dot, last && styles.end)} />
      <p>
        <span className={styles.name}>{name}</span>
        <br />
        <span className={styles.detail}>{detail}</span>
      </p>
      <p className={styles.time}>{time}</p>
    </div>
  );
  return (
    <>
      <svg
        aria-hidden
        preserveAspectRatio="xMidYMin slice"
        viewBox="0 0 300 300"
        className={styles.lines}
      >
        <path d={waves} fill="none" stroke="currentColor" strokeWidth="0.75" />
      </svg>
      <div className={styles.main}>
        <div className={styles.head}>
          <span>{company}</span>
          <span>{number}</span>
        </div>
        <div className={styles.route}>
          <span aria-hidden className={styles.track} />
          {stop(from, false)}
          {stop(to, true)}
        </div>
        <Facts
          facts={[{ label: 'Time', value: duration }, ...facts]}
          className={cn(tearTicketStyles.facts, styles.facts)}
        />
      </div>
    </>
  );
}

function Concert({ title, by, picture, facts }: ShowTicket) {
  const styles = showStyles;
  return (
    <>
      {picture && <img src={picture} alt="" draggable={false} className={styles.picture} />}
      <div className={styles.concert}>
        <p className={styles.title}>{title}</p>
        <p className={styles.by}>{by}</p>
        <Facts facts={facts} className={cn(tearTicketStyles.facts, styles.facts)} />
      </div>
    </>
  );
}

function Cinema({ title, by, facts }: ShowTicket) {
  const styles = showStyles;
  return (
    <div className={styles.cinema}>
      <div className={styles.frame}>
        <p className={styles.admit}>
          <Star aria-hidden className={styles.star} />
          Admit one
          <Star aria-hidden className={styles.star} />
        </p>
        <p className={styles.film}>{title}</p>
        <p className={styles.by}>{by}</p>
        <Facts facts={facts} className={cn(tearTicketStyles.facts, styles.filmFacts)} />
      </div>
    </div>
  );
}

/** The upper part, printed differently for each kind of ticket. */
export function Face({ ticket }: { ticket: Ticket }) {
  switch (ticket.look) {
    case 'flight':
      return <Flight {...ticket} />;
    case 'train':
      return <Train {...ticket} />;
    case 'concert':
      return <Concert {...ticket} />;
    case 'cinema':
      return <Cinema {...ticket} />;
  }
}
