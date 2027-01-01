import type { ComponentPropsWithoutRef } from 'react';

export type EvalResult = 'passed' | 'failed' | 'running' | 'queued';

export interface EvalCase {
  id: string;
  name: string;
  result: EvalResult;
  /** How it ended with the version before. */
  before?: 'passed' | 'failed';
  /** What it did instead, or why it failed. */
  detail?: string;
}

export interface AgentEvalsProps extends Omit<ComponentPropsWithoutRef<'section'>, 'children'> {
  title: string;
  cases: readonly EvalCase[];
}
