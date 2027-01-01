import type { ComponentPropsWithoutRef } from 'react';

export interface VoiceFieldProps extends Omit<ComponentPropsWithoutRef<'section'>, 'children'> {
  /** How loud it is right now, from 0 to 1. It is asked once a frame, so it can read a microphone. */
  level: () => number;
  /** What was understood so far. New words at the end are built from sparks. */
  text: string;
  listening: boolean;
  onListeningChange: (listening: boolean) => void;
  /** How long it has been listening. */
  seconds: number;
  /** Any CSS color, also a variable. */
  color?: string;
  /** Shown before the first word. */
  placeholder?: string;
}
