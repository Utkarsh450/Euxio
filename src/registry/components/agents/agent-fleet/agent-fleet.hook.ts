import { useRef, useState, type FocusEvent, type KeyboardEvent, type RefObject } from 'react';
import { arrowIndex } from '@/registry/core/arrow-keys';
import { orderAgents } from './agent-fleet.logic';
import type { FleetAgent } from './agent-fleet.types';

/** Sorts the agents, but never while somebody points at them or uses the keys. */
export function useOrder(area: RefObject<HTMLElement | null>, agents: readonly FleetAgent[]) {
  const [held, setHeld] = useState<readonly string[]>();
  const by = useRef({ pointer: false, keys: false });
  const ordered = orderAgents(agents, held);

  function hold(change: Partial<typeof by.current>) {
    Object.assign(by.current, change);
    const { pointer, keys } = by.current;
    setHeld((now) => (pointer || keys ? (now ?? ordered.map(({ id }) => id)) : undefined));
  }

  return {
    ordered,
    pointerProps: {
      onPointerEnter: () => hold({ pointer: true }),
      onPointerLeave: () => hold({ pointer: false }),
    },
    focusProps: {
      // A click also leaves the focus behind. That alone must not hold the order for good.
      onFocus: ({ target }: FocusEvent<HTMLElement>) =>
        hold({
          keys: (area.current?.contains(target) ?? false) && target.matches(':focus-visible'),
        }),
      onBlur: ({ relatedTarget }: FocusEvent<HTMLElement>) => {
        const inside = relatedTarget instanceof Node && area.current?.contains(relatedTarget);
        if (!inside) hold({ keys: false });
      },
    },
  };
}

/** One stop for the Tab key, and arrows from row to row, so a long list is no trap. */
export function useRows(ordered: readonly FleetAgent[], selected: string | undefined) {
  const [last, setLast] = useState<string>();
  const has = (id: string | undefined) => ordered.some((agent) => agent.id === id);
  const active = has(last) ? last : has(selected) ? selected : ordered[0]?.id;

  return {
    active,
    setActive: setLast,
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      const buttons = [...event.currentTarget.querySelectorAll<HTMLElement>('[data-pick]')];
      const row = event.target instanceof Element ? event.target.closest('li') : null;
      const now = buttons.findIndex((button) => row?.contains(button));
      const next = now < 0 ? undefined : arrowIndex(event.key, now, buttons.length);
      if (next === undefined) return;
      event.preventDefault();
      buttons[next]?.focus();
    },
  };
}
