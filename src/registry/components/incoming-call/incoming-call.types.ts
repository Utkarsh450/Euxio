import type { WidgetBaseProps } from '@/registry/core/widget';

export interface IncomingCallProps extends WidgetBaseProps {
  name: string;
  /** The address of a square photo. */
  photo: string;
  /** For example "Video call". */
  kind: string;
  onAnswer?: () => void;
  /** Runs when a call is declined or ended. */
  onEnd?: (seconds: number) => void;
}
