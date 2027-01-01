import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';
import { AgentFace } from '@/registry/core/agent-status';
import { useContentHeight } from '@/registry/core/content-height';
import { instant, spring } from '@/registry/core/motion';
import { useOpen } from '@/registry/core/open-state';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { clock, crewInWords, pillWidth, stepsOf } from './agent-crew.logic';
import { CrewMeter, CrewRow } from './agent-crew.member';
import { CrewStrip } from './agent-crew.strip';
import { agentCrewStyles as styles } from './agent-crew.styles';
import type { AgentCrewProps } from './agent-crew.types';

const OPEN_WIDTH = 416;
const quick = { duration: 0.16 } as const;

/** A lead and its helpers. Closed it is a pill for the corner of a page, open it is the whole story. */
export function AgentCrew({
  lead,
  task,
  members,
  seconds,
  cost,
  history,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  className,
  ...props
}: AgentCrewProps) {
  const id = useId();
  const still = useReducedMotion() ?? false;
  const move = still ? instant : spring;
  const [open, change] = useOpen(controlled, defaultOpen, onOpenChange);
  const [chosen, setChosen] = useState<string | null>(null);
  const { ref, height } = useContentHeight();
  const { done, all } = stepsOf(members);

  return (
    <motion.div
      initial={false}
      animate={{ maxWidth: open ? OPEN_WIDTH : pillWidth(members) }}
      transition={move}
      className="mx-auto w-full"
    >
      <section
        {...props}
        aria-label={task}
        // Half of the height, so it is a pill. Open it is a card like all others.
        style={{ borderRadius: open ? 20 : 24, ...props.style }}
        className={cn(styles.root, className)}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => change(!open)}
          className={`group/crew ${styles.head}`}
        >
          <span className={styles.faces}>
            <AgentFace agent={lead} className={cn(styles.face, 'relative z-1')} />
            <AnimatePresence initial={false}>
              {!open &&
                members.map((member) => (
                  <motion.span
                    key={member.id}
                    initial={{ opacity: 0, marginLeft: -28 }}
                    animate={{ opacity: 1, marginLeft: -8 }}
                    exit={{ opacity: 0, marginLeft: -28 }}
                    transition={move}
                    className={styles.seat}
                  >
                    <AgentFace
                      agent={member}
                      className={cn(styles.face, member.status === 'waiting' && styles.waits)}
                    />
                  </motion.span>
                ))}
            </AnimatePresence>
          </span>
          <AnimatePresence mode="popLayout" initial={false}>
            {open ? (
              <motion.span
                key="words"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={quick}
                className={styles.words}
              >
                <span className={styles.task}>{task}</span>
                <span className={styles.facts}>
                  <span>{clock(seconds)}</span>
                  {cost && <span>{cost}</span>}
                </span>
              </motion.span>
            ) : (
              <motion.span
                key="meters"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={quick}
                className={styles.meters}
              >
                <span className="sr-only">{task}</span>
                {members.map((member) => (
                  <CrewMeter key={member.id} member={member} />
                ))}
              </motion.span>
            )}
          </AnimatePresence>{' '}
          <span className={styles.count}>
            <RollingNumber value={done} />
            <span className={styles.all}>/{all}</span> <span className="sr-only">steps</span>
          </span>
          <ChevronDown aria-hidden className={styles.arrow} />
        </button>
        <motion.div
          id={id}
          inert={!open}
          initial={false}
          animate={{ height: open ? (height ?? 'auto') : 0, opacity: open ? 1 : 0 }}
          transition={move}
          className="overflow-clip"
        >
          <div ref={ref}>
            <ul aria-label={`Team of ${lead.name}`} className={styles.list}>
              {members.map((member) => (
                <CrewRow
                  key={member.id}
                  member={member}
                  lead={lead.name}
                  open={chosen === member.id}
                  onToggle={() => setChosen(chosen === member.id ? null : member.id)}
                />
              ))}
            </ul>
            <div className={styles.strip}>
              <CrewStrip history={history} people={[lead, ...members]} />
            </div>
          </div>
        </motion.div>
        <output className="sr-only">{crewInWords(members)}</output>
      </section>
    </motion.div>
  );
}
