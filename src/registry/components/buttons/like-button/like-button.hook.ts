import { useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import type { LikeButtonProps } from './like-button.types';
import { playSound } from '@/registry/core/sound';

/** Shows the change at once. Changing your mind cancels the save that is still running. */
export function useLike({
  liked,
  onLikedChange,
}: Pick<LikeButtonProps, 'liked' | 'onLikedChange'>) {
  const { status, error, run } = useAsyncAction();
  const [wanted, setWanted] = useState(liked);
  /** Hearts that were already liked do not burst when the page opens. */
  const [touched, setTouched] = useState(false);
  const pending = status === 'pending';
  const shown = pending ? wanted : liked;

  return {
    pending,
    error,
    shown,
    bursting: touched && shown,
    flip: () => {
      const next = !shown;
      playSound(next ? 'pop' : 'off');
      setTouched(true);
      setWanted(next);
      void run((signal) => onLikedChange(next, { signal }));
    },
  };
}
