import { ChevronDown, Wrench } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useId, useState } from 'react';
import { useContentHeight } from '@/registry/core/content-height';
import { instant, spring } from '@/registry/core/motion';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { ToolCallCard } from './agent-tool-call.card';
import { durationText } from './agent-tool-call.logic';
import { agentToolCallStyles as styles } from './agent-tool-call.styles';
import { summaryOf } from './agent-tool-call.summary';
import type { AgentToolCallsProps } from './agent-tool-call.types';

/** All tools of one answer. When the work is done they fold into one line. */
export function AgentToolCalls({
  calls,
  open: openProp,
  onOpenChange,
  className,
  ...props
}: AgentToolCallsProps) {
  // Unset until somebody uses it. From then on it never opens or closes by itself.
  const [chosen, setChosen] = useState<boolean>();
  const { ref: content, height } = useContentHeight();
  const still = useReducedMotion() ?? false;
  const list = useId();
  if (calls.length === 0) return null;

  const { words, seconds, kinds, failed, over, spoken } = summaryOf(calls);
  const open = openProp ?? chosen ?? !over;
  const keepOpen = () => {
    if (chosen === undefined && open) setChosen(true);
  };

  return (
    <section
      {...props}
      aria-label={props['aria-label'] ?? 'Tools'}
      className={cn(styles.group, className)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={list}
        onClick={() => {
          setChosen(!open);
          onOpenChange?.(!open);
        }}
        className={styles.groupHead}
      >
        <span aria-hidden className={styles.icons}>
          {kinds.map(({ name, icon }) => (
            <span key={name} className={styles.smallTile}>
              {icon ?? <Wrench />}
            </span>
          ))}
        </span>
        <TextSwap id={words} className={styles.groupWords}>
          <span className={styles.short}>{words}</span>
        </TextSwap>
        {failed > 0 && <span className={styles.groupFailed}>{failed} failed</span>}
        <span className={styles.groupFacts}>{durationText(seconds)}</span>
        <ChevronDown aria-hidden className={cn(styles.chevron, open && styles.chevronOpen)} />
      </button>
      <motion.div
        id={list}
        inert={!open}
        initial={false}
        animate={{ height: open ? (height ?? 'auto') : 0, opacity: open ? 1 : 0 }}
        transition={still ? instant : spring}
        onFocusCapture={keepOpen}
        onPointerDownCapture={keepOpen}
        className={styles.groupClip}
      >
        <div ref={content} className={styles.list}>
          {calls.map(({ id, ...call }) => (
            <ToolCallCard key={id} {...call} silent />
          ))}
        </div>
      </motion.div>
      <output className="sr-only">{spoken}</output>
    </section>
  );
}
