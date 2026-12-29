import { useRef, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { capturePointer, scaleOf } from '@/registry/core/pointer';
import { isTall, middleOf, percentOf } from './rope-flow.board';
import type { FlowStep, RopeFlowProps } from './rope-flow.types';

const arrows: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
/** Percent of the board for one press of an arrow key. */
const NUDGE = 3;

const within = (value: number) => Math.max(0, Math.min(100, value));

/** Moves a card with a finger or with the arrow keys. */
export function useMoveStep(
  root: RefObject<HTMLElement | null>,
  onStepMove: RopeFlowProps['onStepMove'],
) {
  const held = useRef<{ x: number; y: number; scale: number } | null>(null);
  if (!onStepMove) return () => ({});

  return (step: FlowStep) => ({
    onPointerDown(event: PointerEvent<HTMLElement>) {
      const board = root.current;
      if (event.button !== 0 || !board) return;
      const card = event.currentTarget;
      const middle = middleOf(
        step,
        { width: card.offsetWidth, height: card.offsetHeight },
        { width: board.clientWidth, height: board.clientHeight },
      );
      const scale = scaleOf(board);
      held.current = {
        x: middle.x - event.clientX / scale,
        y: middle.y - event.clientY / scale,
        scale,
      };
      capturePointer(card, event.pointerId);
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const board = root.current;
      const from = held.current;
      if (!from || !board) return;
      onStepMove(
        step.id,
        percentOf(
          { x: from.x + event.clientX / from.scale, y: from.y + event.clientY / from.scale },
          { width: board.clientWidth, height: board.clientHeight },
        ),
      );
    },
    onPointerUp() {
      held.current = null;
    },
    onPointerCancel() {
      held.current = null;
    },
    onKeyDown(event: KeyboardEvent<HTMLElement>) {
      const way = arrows[event.key];
      const board = root.current;
      if (!way || !board) return;
      event.preventDefault();
      const [right, down] = isTall(board.clientWidth) ? [way[1], way[0]] : way;
      onStepMove(step.id, {
        x: within(step.x + right * NUDGE),
        y: within(step.y + down * NUDGE),
      });
    },
  });
}
