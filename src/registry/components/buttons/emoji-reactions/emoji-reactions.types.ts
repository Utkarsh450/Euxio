import type { ComponentPropsWithRef } from 'react';

export interface EmojiChoice {
  emoji: string;
  /** Read by screen readers, for example "Party". */
  label: string;
}

export interface EmojiReaction extends EmojiChoice {
  count: number;
  /** True when the current person reacted. */
  mine: boolean;
}

export interface EmojiReactionsProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'onToggle'
> {
  reactions: readonly EmojiReaction[];
  choices: readonly EmojiChoice[];
  /** Adds or removes the current person's reaction. Pair it with `toggleReaction`. */
  onToggle: (choice: EmojiChoice) => void;
}
