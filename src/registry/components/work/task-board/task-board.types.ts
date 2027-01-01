import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface TaskCard {
  id: string;
  title: string;
  /** Shown under the title, for example a label or a person. */
  detail?: ReactNode;
}

export interface TaskColumn {
  id: string;
  title: string;
  cards: readonly TaskCard[];
}

export interface TaskBoardProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  label: string;
  columns: readonly TaskColumn[];
  /** Runs once per move, when the card is dropped. */
  onColumnsChange: (columns: readonly TaskColumn[]) => void;
  emptyText?: string;
}
