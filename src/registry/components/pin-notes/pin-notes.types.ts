import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface Pin {
  /** The `data-pin` name of the part it belongs to. */
  target: string;
  note: string;
}

export interface PinNotesProps extends Omit<
  ComponentPropsWithRef<'section'>,
  'children' | 'onCopy'
> {
  /** Any design. Give each part that can have a note a name: `data-pin="Buy button"`. */
  children: ReactNode;
  /** What the design is called, for the prompt. */
  label: string;
  pins: readonly Pin[];
  onPinsChange: (pins: readonly Pin[]) => void;
  /** Gets the prompt instead of the clipboard, for example to send it to an agent. */
  onPrompt?: ((prompt: string) => Promise<void> | void) | undefined;
}
