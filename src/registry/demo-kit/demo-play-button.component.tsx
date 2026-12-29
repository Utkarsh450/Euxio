import { Pause, Play } from 'lucide-react';
import { demoStageStyles as styles } from './demo-stage.styles';

interface DemoPlayButtonProps {
  name: string;
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
}

export function DemoPlayButton({ name, playing, onPlayingChange }: DemoPlayButtonProps) {
  const Icon = playing ? Pause : Play;
  return (
    <button
      type="button"
      aria-label={playing ? `Stop ${name} demo` : `Play ${name} demo`}
      onClick={() => onPlayingChange(!playing)}
      className={styles.button}
    >
      <span className={styles.face}>
        <Icon aria-hidden className={styles.playIcon} />
      </span>
    </button>
  );
}
