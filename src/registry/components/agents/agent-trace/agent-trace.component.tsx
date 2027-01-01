import { AnimatePresence, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { cn } from '@/registry/core/utils';
import { announce, isOpen } from './agent-trace.open';
import { TraceStep } from './agent-trace.step';
import { agentTraceStyles as styles } from './agent-trace.styles';
import type { AgentTraceProps } from './agent-trace.types';

/** The work of an agent as a list that grows. Each step can be opened. */
export function AgentTrace({ label, steps, className, ...props }: AgentTraceProps) {
  const [chosen, setChosen] = useState<Readonly<Record<string, boolean>>>({});
  const still = useReducedMotion() ?? false;
  const busy = steps.some(({ status }) => status === 'running');
  return (
    <section {...props} aria-label={label} aria-busy={busy} className={cn(styles.root, className)}>
      <ol>
        <AnimatePresence initial={false}>
          {steps.map((step, index) => (
            <TraceStep
              key={step.id}
              step={step}
              open={isOpen(step, chosen)}
              isLast={index === steps.length - 1}
              still={still}
              onOpenChange={(open) => setChosen({ ...chosen, [step.id]: open })}
            />
          ))}
        </AnimatePresence>
      </ol>
      <output className="sr-only">{announce(steps)}</output>
    </section>
  );
}
