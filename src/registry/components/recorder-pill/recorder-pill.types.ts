import type { WidgetBaseProps } from '@/registry/core/widget';

export interface RecorderPillProps extends WidgetBaseProps {
  title: string;
  recording: boolean;
  /** How long it has recorded. */
  seconds: number;
  /** How loud it is on the left and on the right, from 0 to 1. */
  levels: readonly [left: number, right: number];
  onRecordingChange: (recording: boolean) => void;
}
