import { Plus, Undo2 } from 'lucide-react';
import { Reorder } from 'motion/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Action } from '@/registry/core/agent-action';
import { keyTarget, moveItem, sameOrder } from '@/registry/core/order';
import { cn } from '@/registry/core/utils';
import { StepField } from './agent-plan.field';
import { add, putBack, rename, type Removed } from './agent-plan.logic';
import { EditableStep } from './agent-plan.row';
import { agentPlanStyles as styles } from './agent-plan.styles';
import type { PlanStep } from './agent-plan.types';

interface PlanEditorProps {
  title: string;
  steps: readonly PlanStep[];
  locked: boolean;
  canAdd: boolean;
  onStepsChange: (steps: readonly PlanStep[]) => void;
}

/** The steps while the plan can still be changed. */
export function PlanEditor({ title, steps, locked, canAdd, onStepsChange }: PlanEditorProps) {
  const helpId = useId();
  const root = useRef<HTMLDivElement>(null);
  /** The order during a drag. Yours changes once, at the end. */
  const [draft, setDraft] = useState<readonly string[] | null>(null);
  /** The last one is the first to come back. */
  const [removed, setRemoved] = useState<readonly Removed[]>([]);
  const [adding, setAdding] = useState(false);
  const [news, setNews] = useState('');
  /** The step to scroll to, once it has left its old place. A new one has none. */
  const follow = useRef<{ id: string; from?: number }>(undefined);

  // After every change, because the new order comes from the owner.
  useEffect(() => {
    if (!follow.current) return;
    const { id, from } = follow.current;
    const rows = [...(root.current?.querySelectorAll<HTMLElement>('[data-step]') ?? [])];
    const at = rows.findIndex(({ dataset }) => dataset['step'] === id);
    const row = rows[at];
    const list = row?.parentElement;
    // This can still be the old order: the owner may take a moment to pass on the new one.
    if (!row || !list || at === from) return;
    follow.current = undefined;
    // Not scrollIntoView: that would go where the row still seems to be while it glides.
    const end = row.offsetTop + row.offsetHeight;
    if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
    else if (end > list.scrollTop + list.clientHeight) list.scrollTop = end - list.clientHeight;
    // The list can itself be partly out of sight, in the page or in a box that scrolls.
    list.scrollIntoView({ block: 'nearest' });
  });

  const ids = steps.map(({ id }) => id);
  // Steps can come and go during a drag, so the draft only sorts what is there.
  const order = draft
    ? [...draft.filter((id) => ids.includes(id)), ...ids.filter((id) => !draft.includes(id))]
    : ids;
  const shown = order.flatMap((id) => steps.find((step) => step.id === id) ?? []);
  const last = removed.at(-1);

  function change(next: readonly PlanStep[], words: string) {
    if (next === steps || locked) return;
    setNews(words);
    onStepsChange(next);
  }

  function reorder(next: readonly string[], moved: string) {
    setDraft(null);
    if (sameOrder(next, ids)) return;
    const name = steps.find(({ id }) => id === moved)?.label ?? '';
    change(
      next.flatMap((id) => steps.find((step) => step.id === id) ?? []),
      `${name} is now ${next.indexOf(moved) + 1} of ${next.length}`,
    );
  }

  function onMoveKey(event: KeyboardEvent, id: string) {
    const from = ids.indexOf(id);
    const to = keyTarget(event.key, from, ids.length);
    if (to === undefined || draft || locked) return;
    event.preventDefault();
    if (to !== from) follow.current = { id, from };
    reorder(moveItem(ids, from, to), id);
  }

  function remove(step: PlanStep, index: number) {
    // The next one takes the place, so the keyboard can go on from there.
    const neighbor = steps[index + 1] ?? steps[index - 1];
    const buttons = root.current?.querySelectorAll<HTMLElement>('[data-step]') ?? [];
    [...buttons]
      .find((row) => row.dataset['step'] === neighbor?.id)
      ?.querySelector<HTMLElement>('[data-remove]')
      ?.focus({ preventScroll: true });
    setRemoved([...removed, { step, index }]);
    change(
      steps.filter(({ id }) => id !== step.id),
      `Removed ${step.label}. You can undo it.`,
    );
  }

  return (
    <div ref={root}>
      {steps.length > 0 ? (
        <Reorder.Group
          axis="y"
          layoutScroll
          values={[...order]}
          onReorder={setDraft}
          aria-label={`Steps of ${title}`}
          className={styles.list}
        >
          {shown.map((step, index) => (
            <EditableStep
              key={step.id}
              step={step}
              place={index + 1}
              helpId={helpId}
              locked={locked}
              onGrab={() => setDraft(ids)}
              onDrop={() => reorder(order, step.id)}
              onMoveKey={(event) => onMoveKey(event, step.id)}
              onRename={(text) => change(rename(steps, step.id, text), `Changed step ${index + 1}`)}
              onRemove={() => remove(step, index)}
            />
          ))}
        </Reorder.Group>
      ) : (
        <p className={styles.empty}>
          {canAdd ? 'No steps yet. Add the first one.' : 'This plan has no steps.'}
        </p>
      )}
      {canAdd &&
        !locked &&
        (adding ? (
          <div className={styles.add}>
            <span aria-hidden className={styles.number}>
              {steps.length + 1}
            </span>
            <div className={styles.words}>
              <StepField
                label="New step"
                placeholder="What should it do?"
                onSubmit={(text) => {
                  const next = add(steps, text);
                  const added = next.at(-1);
                  follow.current = added && { id: added.id };
                  change(next, `Added ${text.trim()}`);
                }}
                onClose={() => setAdding(false)}
              />
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className={cn(styles.add, styles.addButton)}
          >
            <span aria-hidden className={styles.plus}>
              <Plus />
            </span>
            Add step
          </button>
        ))}
      {last && !locked && (
        <div className={styles.removed}>
          <span className={styles.removedText}>Removed “{last.step.label}”</span>
          <Action
            look="quiet"
            onClick={() => {
              setRemoved(removed.slice(0, -1));
              follow.current = { id: last.step.id };
              change(putBack(steps, last), `${last.step.label} is back`);
            }}
          >
            <Undo2 aria-hidden />
            Undo
          </Action>
        </div>
      )}
      <p id={helpId} hidden>
        Drag, or use the up and down arrow keys.
      </p>
      <output className="sr-only">{news}</output>
    </div>
  );
}
