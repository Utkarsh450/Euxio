import { Volume2, VolumeX } from 'lucide-react';
import { playSound } from '@/registry/core/sound';
import { useSoundsStore } from './sounds.store';

/** Turns the sounds of every live component on or off. */
export function SoundSwitch({ className = '' }: { className?: string }) {
  const on = useSoundsStore((state) => state.on);
  const setOn = useSoundsStore((state) => state.setOn);
  const Icon = on ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      aria-label="Sounds"
      aria-pressed={on}
      title={on ? 'Sounds are on' : 'Sounds are off'}
      onClick={() => {
        setOn(!on);
        // Silent when it was just turned off.
        playSound('on');
      }}
      className={`group inline-flex size-11 hover-pop cursor-pointer items-center justify-center rounded-full bg-muted hover:bg-secondary ${className}`}
    >
      <Icon
        aria-hidden
        className="size-5 transition-transform duration-300 ease-spring motion-safe:group-hover:scale-110"
      />
    </button>
  );
}
