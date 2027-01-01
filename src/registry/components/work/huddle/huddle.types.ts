import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface HuddlePerson {
  id: string;
  name: string;
  /** A picture. Without one, the first letter of the name is shown. */
  avatar?: ReactNode;
}

export interface HuddleOption {
  id: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
}

export interface HuddleProps extends Omit<ComponentPropsWithRef<'section'>, 'children' | 'title'> {
  title?: string;
  /** Everyone who is already in the room, without you. */
  people: readonly HuddlePerson[];
  you: HuddlePerson;
  /** The ids of whoever is talking right now. */
  speaking?: readonly string[];
  /** Connect here. Throw an error to show its message and let people try again. */
  onJoin?: (options: { signal: AbortSignal }) => void | Promise<void>;
  onLeave?: () => void;
  onMutedChange?: (muted: boolean) => void;
  /** What the "More" button offers. Without any, the button is left out. */
  options?: readonly HuddleOption[];
}
