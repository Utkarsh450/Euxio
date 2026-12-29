import { Check, LoaderCircle, X } from 'lucide-react';
import { useMemo, useRef } from 'react';
import { useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { nextText, words } from './rope-flow.board';
import { createRopeFlow } from './rope-flow.engine';
import { useMoveStep } from './rope-flow.hook';
import { ropeFlowStyles as styles } from './rope-flow.styles';
import type { FlowState, RopeFlowProps } from './rope-flow.types';

function Badge({ state }: { state: FlowState }) {
  if (state === 'running') {
    return (
      <span aria-hidden className={cn(styles.badge, 'bg-(--flow)')}>
        <LoaderCircle className="size-3! motion-safe:animate-spin" strokeWidth={3} />
      </span>
    );
  }
  if (state !== 'done' && state !== 'failed') return null;
  const Icon = state === 'done' ? Check : X;
  return (
    <span
      key={state}
      aria-hidden
      className={cn(styles.badge, state === 'done' ? 'bg-(--flow)' : 'bg-[#e5484d]')}
    >
      <Icon className="size-3!" strokeWidth={3.4} />
    </span>
  );
}

/** What an agent does, step by step. The ropes between the steps hang and swing, and carry the light. */
export function RopeFlow({
  label,
  steps,
  links,
  onStepMove,
  slack = 0.16,
  color = '#1f6bff',
  className,
  style,
  ...props
}: RopeFlowProps) {
  const root = useRef<HTMLElement>(null);
  const settings = useMemo(() => ({ steps, links, slack, color }), [steps, links, slack, color]);
  const { host, canvas } = useCanvasEngine(createRopeFlow, settings);
  const moves = useMoveStep(root, onStepMove);
  return (
    <section
      {...props}
      ref={root}
      aria-label={label}
      style={Object.assign({ '--flow': color }, style)}
      className={cn(styles.root, className)}
    >
      <div ref={host} aria-hidden className={styles.layer}>
        <canvas ref={canvas} className={styles.canvas} />
      </div>
      <ol>
        {steps.map((step) => {
          const inside = (
            <>
              <span aria-hidden className={styles.icon}>
                {step.icon}
                <Badge state={step.state} />
              </span>
              <span className="min-w-0">
                <span className={styles.label}>{step.label}</span>
                <span className={styles.note}>{step.note ?? words[step.state]}</span>
              </span>
              <span className="sr-only">
                {`. ${words[step.state]}. ${nextText(step.id, links, steps)}.`}
              </span>
            </>
          );
          return (
            <li key={step.id} data-step={step.id} className={styles.step}>
              {onStepMove ? (
                <button
                  type="button"
                  aria-roledescription="step you can move with the arrow keys"
                  data-state={step.state}
                  {...moves(step)}
                  className={cn(styles.card, styles.movable)}
                >
                  {inside}
                </button>
              ) : (
                <div data-state={step.state} className={styles.card}>
                  {inside}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
