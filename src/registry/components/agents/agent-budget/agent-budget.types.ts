import type { ComponentPropsWithRef } from 'react';

export interface BudgetLine {
  id: string;
  label: string;
  /** For example "214 calls". */
  note?: string;
  amount: number;
}

export interface AgentBudgetProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  title: string;
  /** What the money went to. Together they are what was spent. */
  lines: readonly BudgetLine[];
  /** At this amount the run has to stop. Your code stops it, this component asks what is next. */
  limit: number;
  currency?: string;
  /** `running` still spends, `done` never will again. */
  status: 'running' | 'done';
  /** Raises the limit, and the run goes on. Leave it out when nobody may do that here. */
  onLimitChange?: (limit: number) => void;
  onStop?: () => void;
  /** By how much people can raise it. */
  raises?: readonly number[];
}
