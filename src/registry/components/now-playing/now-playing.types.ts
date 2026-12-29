import type { WidgetBaseProps } from '@/registry/core/widget';

export interface NowPlayingProps extends WidgetBaseProps {
  title: string;
  artist: string;
  /** The address of a square picture. */
  art: string;
  /** In seconds. */
  duration: number;
  position: number;
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  onPositionChange: (position: number) => void;
  onPrevious?: () => void;
  onNext?: () => void;
}
