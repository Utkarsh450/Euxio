import type { WidgetBaseProps } from '@/registry/core/widget';

export interface DeployStep {
  id: string;
  label: string;
  state: 'waiting' | 'running' | 'done' | 'failed';
  /** How long it has taken so far. */
  seconds?: number;
}

export interface DeployStatusProps extends WidgetBaseProps {
  version: string;
  /** Where it goes, for example "Production". */
  target: string;
  steps: readonly DeployStep[];
}
