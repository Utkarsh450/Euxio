import { GripVertical, X } from 'lucide-react';
import { Reorder, useDragControls, useReducedMotion } from 'motion/react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { AgentStatusIcon, AgentStatusMark, statusWords } from '@/registry/core/agent-status';
import { instant, spring } from '@/registry/core/motion';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { StepField } from './agent-plan.field';
import { agentPlanStyles as styles } from './agent-plan.styles';
import type { PlanStep } from './agent-plan.types';

const REST = '0 0 0 0 rgb(0 0 0 / 0), 0 0 0 0 rgb(0 0 0 / 0)';
const LIFTED = '0 0 0 0.5px rgb(128 128 128 / 0.35), 0 10px 24px -8px rgb(0 0 0 / 0.28)';

interface EditableStepProps {
  step: PlanStep;
  place: number;
  helpId: string;
  /** Nothing can be changed right now. */
  locked: boolean;
  onGrab: () => void;
  onDrop: () => void;
  onMoveKey: (event: KeyboardEvent) => void;
  onRename: (text: string) => void;
  onRemove: () => void;
}

/** A step that can be moved, renamed and removed. */
export function EditableStep({
  step,
  place,
  helpId,
  locked,
  onGrab,
  onDrop,
  onMoveKey,
  onRename,
  onRemove,
}: EditableStepProps) {
  const controls = useDragControls();
  const still = useReducedMotion() ?? false;
  const [editing, setEditing] = useState(false);
  const label = useRef<HTMLButtonElement>(null);
  const back = useRef(false);

  return (
    <Reorder.Item
      value={step.id}
      data-step={step.id}
      // Only the handle drags, so a finger on the text still scrolls.
      dragListener={false}
      dragControls={controls}
      dragElastic={0.12}
      initial={still ? false : { opacity: 0 }}
      animate={{ opacity: 1, boxShadow: REST }}
      whileDrag={{ boxShadow: LIFTED }}
      transition={still ? instant : spring}
      dragTransition={still ? { power: 0, timeConstant: 0 } : {}}
      onDragStart={onGrab}
      onDragEnd={onDrop}
      className={styles.row}
    >
      <span aria-hidden className={styles.number}>
        {place}
      </span>
      <div className={styles.words}>
        {editing && !locked ? (
          <StepField
            label={`Text of step ${place}`}
            start={step.label}
            onSubmit={(text) => {
              onRename(text);
              back.current = true;
              setEditing(false);
            }}
            onClose={() => {
              back.current = document.activeElement?.tagName === 'TEXTAREA';
              setEditing(false);
            }}
          />
        ) : (
          <button
            ref={(button) => {
              label.current = button;
              // Back from the field: the keyboard goes on where it was.
              if (button && back.current) button.focus({ preventScroll: true });
              back.current = false;
            }}
            type="button"
            title="Edit"
            aria-disabled={locked}
            onClick={() => {
              if (!locked) setEditing(true);
            }}
            className={cn(styles.label, styles.rename)}
          >
            {step.label}
          </button>
        )}
        {step.detail && <span className={styles.detail}>{step.detail}</span>}
      </div>
      <div className={styles.tools}>
        <button
          type="button"
          data-remove
          aria-label={`Remove ${step.label}`}
          aria-disabled={locked}
          onClick={() => {
            if (!locked) onRemove();
          }}
          className={styles.remove}
        >
          <X aria-hidden />
        </button>
        <button
          type="button"
          aria-label={`Move ${step.label}, place ${place}`}
          aria-describedby={helpId}
          aria-disabled={locked}
          onPointerDown={(event) => {
            if (event.button === 0 && !locked) controls.start(event);
          }}
          onKeyDown={onMoveKey}
          className={styles.handle}
        >
          <GripVertical aria-hidden />
        </button>
      </div>
    </Reorder.Item>
  );
}

/** A step of a decided plan: how far it is. */
export function RunningStep({
  step,
  place,
  last,
}: {
  step: PlanStep;
  place: number;
  last: boolean;
}) {
  const status = step.status ?? 'queued';
  const loud = status === 'running' || status === 'failed';
  return (
    <li className={styles.row}>
      {!last && <span aria-hidden className={styles.line} />}
      <TextSwap id={status} className={styles.state}>
        {status === 'queued' ? (
          <span aria-hidden className={styles.number}>
            {place}
          </span>
        ) : (
          <AgentStatusIcon status={status} />
        )}
      </TextSwap>
      <div className={styles.words}>
        <span className={cn(styles.label, status === 'queued' && styles.waits)}>{step.label}</span>
        {step.detail && <span className={styles.detail}>{step.detail}</span>}
      </div>
      {loud ? (
        <AgentStatusMark status={status} className="pl-2 *:[svg]:hidden" />
      ) : (
        <span className="sr-only">{statusWords[status]}</span>
      )}
    </li>
  );
}
