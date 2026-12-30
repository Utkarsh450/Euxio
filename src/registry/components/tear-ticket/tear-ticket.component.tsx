import { AnimatePresence, motion } from 'motion/react';
import { Action } from '@/registry/core/agent-action';
import { barsOf } from '@/registry/core/bars';
import { springy } from '@/registry/core/motion';
import { useOpen } from '@/registry/core/open-state';
import { cn } from '@/registry/core/utils';
import { lowerEdge, upperEdge } from './tear-ticket.edge';
import { Face, Facts } from './tear-ticket.faces';
import { useTear } from './tear-ticket.hook';
import { papers, stamps, tearTicketStyles as styles } from './tear-ticket.styles';
import type { TearTicketProps } from './tear-ticket.types';

const spoken = { tear: 'Tear off', renew: 'New ticket' };

/** A paper ticket. Pull the lower part: it opens from the side you hold, and then comes off. */
export function TearTicket({
  ticket,
  torn: wanted,
  defaultTorn = false,
  onTornChange,
  words = spoken,
  className,
  ...props
}: TearTicketProps) {
  const [torn, setTorn] = useOpen(wanted, defaultTorn, onTornChange);
  const tear = useTear(torn, setTorn);
  const paper = papers[ticket.look];
  const stamp = ticket.stamp ?? stamps[ticket.look];
  return (
    <section aria-label="Ticket" {...props} className={cn(styles.root, className)}>
      <div className={styles.ticket}>
        <div style={lowerEdge} className={cn(styles.body, paper.body)}>
          <Face ticket={ticket} />
          <AnimatePresence>
            {torn && (
              <motion.span
                aria-hidden
                initial={{ opacity: 0, scale: 1.7, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, rotate: -11 }}
                exit={{ opacity: 0 }}
                transition={springy}
                className={cn(styles.stamp, paper.stamp)}
              >
                {stamp}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <motion.div
          data-stub=""
          aria-hidden={torn}
          onPointerDown={tear.grab}
          onPointerUp={tear.drop}
          onPan={tear.pull}
          onPanEnd={tear.release}
          style={{ ...upperEdge, ...tear.style, transformOrigin: `${tear.hinge} top` }}
          className={cn(
            styles.stub,
            paper.stub,
            torn ? 'pointer-events-none' : styles.grab,
            tear.held && styles.grabbing,
          )}
        >
          <Facts facts={ticket.stub} className={styles.stubFacts} valueClass={styles.stubValue} />
          <span aria-hidden className={styles.bars}>
            {barsOf(ticket.code, 34).map((width, index) => (
              // oxlint-disable-next-line react/no-array-index-key -- the bars never move
              <span key={index} style={{ width }} className={styles.bar} />
            ))}
          </span>
        </motion.div>
      </div>
      <Action look="outline" onClick={() => setTorn(!torn)}>
        {torn ? words.renew : words.tear}
      </Action>
      <output className="sr-only">{torn ? stamp : ''}</output>
    </section>
  );
}
