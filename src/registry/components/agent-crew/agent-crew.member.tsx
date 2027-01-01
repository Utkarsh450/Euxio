import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { CSSProperties } from 'react';
import { AgentFace } from '@/registry/core/agent-status';
import { instant, spring } from '@/registry/core/motion';
import { PixelMark, type PixelActivity } from '@/registry/core/pixel-mark';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { agentCrewStyles as styles } from './agent-crew.styles';
import type { CrewMember } from './agent-crew.types';

const activities: Readonly<Record<CrewMember['status'], PixelActivity>> = {
  working: 'writing',
  waiting: 'queued',
  done: 'done',
};

/** Its steps as small squares. */
export function CrewMeter({ member }: { member: CrewMember }) {
  return (
    <span aria-hidden className={styles.meter}>
      {Array.from({ length: member.steps }, (_, step) => {
        const isNow = step === member.done && member.status === 'working';
        return (
          <span
            // oxlint-disable-next-line react/no-array-index-key -- a step has no other name
            key={step}
            style={step < member.done || isNow ? { background: member.color } : undefined}
            className={cn(styles.step, isNow && styles.now)}
          />
        );
      })}
    </span>
  );
}

interface CrewRowProps {
  member: CrewMember;
  lead: string;
  open: boolean;
  onToggle: () => void;
}

export function CrewRow({ member, lead, open, onToggle }: CrewRowProps) {
  const still = useReducedMotion() ?? false;
  const { name, doing, status, order, color, steps, done } = member;
  const tone: CSSProperties & { '--who': string } = { '--who': color };
  const branch = status === 'working' ? { borderColor: color } : undefined;
  return (
    <li style={tone} className={`group/member ${styles.row}`}>
      <span aria-hidden className={styles.trunk} />
      <span aria-hidden style={branch} className={styles.branch} />
      <button
        type="button"
        disabled={!order}
        aria-expanded={order ? open : undefined}
        onClick={onToggle}
        className={styles.member}
      >
        <AgentFace
          agent={member}
          className={cn(styles.face, status === 'waiting' && styles.waits)}
        />
        <span className={styles.words}>
          <span className={styles.name}>{name}</span>{' '}
          <span className={styles.doing}>
            <PixelMark activity={activities[status]} className="size-3.5" />
            <TextSwap id={doing} className="min-w-0 truncate">
              {doing}
            </TextSwap>
          </span>
        </span>
        <span className="sr-only">
          , {done} of {steps} steps
        </span>
        <CrewMeter member={member} />
      </button>
      <AnimatePresence initial={false}>
        {open && order && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={still ? instant : spring}
            className={styles.order}
          >
            <p className={styles.orderText}>
              <span className={styles.from}>{lead}</span>
              {order}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
