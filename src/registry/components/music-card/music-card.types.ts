import type { ComponentPropsWithRef, ReactNode } from 'react';

/** Shows and controls any player. It makes no sound by itself. */
export interface MusicCardProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  title: string;
  artist: string;
  /** An image. It is used on the sleeve and on the record. */
  cover: ReactNode;
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  /** Seconds. */
  time: number;
  duration: number;
  /** Called while someone turns the record or moves the bar. */
  onTimeChange: (time: number) => void;
}
