import { useMemo, useRef, useState } from 'react';
import { capturePointer } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createSeesaw } from './seesaw-switch.engine';
import { moon, sun } from './seesaw-switch.signs';
import type { SeesawSwitchProps } from './seesaw-switch.types';

const dayAndNight = [sun, moon] as const;
/** Pixels until a press becomes a pull. */
const TREMBLES = 5;

/** A board on a hinge. Press it or pull one end down, and the light comes out on the other side. */
export function SeesawSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  label = 'Dark mode',
  words = ['DAY', 'NIGHT'],
  lights = ['#ffa31a', '#7f88ff'],
  pictures = dayAndNight,
  width = 320,
  onChange,
  className,
  ...props
}: SeesawSwitchProps) {
  const host = useRef<HTMLSpanElement>(null);
  const [own, setOwn] = useState(defaultChecked);
  const isOn = checked ?? own;
  const [offWord, onWord] = words;
  const [offLight, onLight] = lights;
  const [offPicture, onPicture] = pictures;
  const shown = useMemo(() => [offPicture, onPicture] as const, [offPicture, onPicture]);
  const settings = useMemo(
    () => ({
      isOn,
      words: [offWord, onWord] as const,
      lights: [offLight, onLight] as const,
      pictures: shown,
    }),
    [isOn, offWord, onWord, offLight, onLight, shown],
  );
  const seesaw = useStage(host, createSeesaw, settings);
  const hand = useRef<{ y: number; end: number; isPulling: boolean } | null>(null);
  /** A pull ends in a click, which must not switch it once more. */
  const wasPulled = useRef(false);
  const forgets = useRef<ReturnType<typeof setTimeout>>(undefined);

  function turn(next: boolean) {
    playSound(next ? 'off' : 'on');
    setOwn(next);
    onCheckedChange?.(next);
  }
  function letGo() {
    const wasPulling = hand.current?.isPulling;
    hand.current = null;
    if (!wasPulling) return;
    // The click comes right after this, if it comes at all.
    forgets.current = setTimeout(() => (wasPulled.current = false), 60);
    const next = seesaw.current?.letGo() ?? isOn;
    if (next !== isOn) turn(next);
  }
  return (
    <span
      className={cn('relative inline-block max-w-full shrink-0', className)}
      style={{ width, height: width * 0.62 }}
    >
      <span ref={host} aria-hidden className="pointer-events-none absolute inset-0" />
      <input
        {...props}
        type="checkbox"
        // oxlint-disable-next-line jsx-a11y/role-has-required-aria-props -- The checkbox itself says whether it is on.
        role="switch"
        aria-label={label}
        checked={isOn}
        onPointerDown={(event) => {
          // What belongs to the last pull must not end this one.
          clearTimeout(forgets.current);
          wasPulled.current = false;
          if (event.button !== 0) return;
          const box = event.currentTarget.getBoundingClientRect();
          const end = event.clientX > box.left + box.width / 2 ? 1 : -1;
          hand.current = { y: event.clientY, end, isPulling: false };
        }}
        onPointerMove={(event) => {
          const held = hand.current;
          if (!held) return;
          const down = event.clientY - held.y;
          if (!held.isPulling) {
            if (Math.abs(down) < TREMBLES) return;
            held.isPulling = true;
            wasPulled.current = true;
            capturePointer(event.currentTarget, event.pointerId);
          }
          seesaw.current?.pull(held.end, down);
        }}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        onClick={(event) => {
          if (wasPulled.current) event.preventDefault();
        }}
        onChange={(event) => {
          // React still hears of a click that was stopped.
          if (wasPulled.current) return;
          onChange?.(event);
          turn(event.target.checked);
        }}
        className="absolute inset-0 m-0 size-full cursor-pointer touch-none appearance-none rounded-3xl outline-none focus-visible:outline-3 focus-visible:outline-ring disabled:cursor-not-allowed"
      />
    </span>
  );
}
