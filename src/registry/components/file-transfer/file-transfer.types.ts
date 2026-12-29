import type { WidgetBaseProps } from '@/registry/core/widget';

export interface FileTransferProps extends WidgetBaseProps {
  name: string;
  /** In bytes. */
  sent: number;
  total: number;
  /** In bytes per second. */
  speed: number;
}
