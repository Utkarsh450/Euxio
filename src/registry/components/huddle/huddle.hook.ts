import { useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { playSound } from '@/registry/core/sound';
import type { HuddleProps } from './huddle.types';

type Room = 'out' | 'joining' | 'in';

/** Joining, leaving and muting. Pressing again while joining cancels it. */
export function useHuddle({
  onJoin,
  onLeave,
  onMutedChange,
}: Pick<HuddleProps, 'onJoin' | 'onLeave' | 'onMutedChange'>) {
  const { status, error, run, reset } = useAsyncAction();
  const [muted, setMuted] = useState(false);
  const room: Room = status === 'success' ? 'in' : status === 'pending' ? 'joining' : 'out';

  function mute(next: boolean) {
    playSound(next ? 'off' : 'on');
    setMuted(next);
    onMutedChange?.(next);
  }

  return {
    room,
    error,
    muted,
    toggleMuted: () => mute(!muted),
    press: () => {
      if (room === 'out') {
        void run((signal) => onJoin?.({ signal })).then(({ ok }) => {
          if (ok) playSound('success');
        });
        return;
      }
      reset();
      if (room === 'in') {
        playSound('remove');
        if (muted) mute(false);
        onLeave?.();
      }
    },
  };
}
