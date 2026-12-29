import { useState } from 'react';

/** One open row at a time. Works on its own, or with `openId` from outside. */
export function useOpenRow(
  controlled: string | null | undefined,
  initial: string | null,
  onChange: ((id: string | null) => void) | undefined,
) {
  const [own, setOwn] = useState(initial);
  const openId = controlled === undefined ? own : controlled;

  function toggle(id: string) {
    const next = toggled(openId, id);
    setOwn(next);
    onChange?.(next);
  }

  return { openId, toggle };
}

export const toggled = (openId: string | null, id: string) => (openId === id ? null : id);
