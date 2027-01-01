import { ChoiceSetting, RangeSetting } from '@/registry/demo-kit';
import type { Backdrop, StageControl, StageTheme } from './component-look.hook';

const backdrops: readonly { value: Backdrop; label: string }[] = [
  { value: 'dots', label: 'Dots' },
  { value: 'grid', label: 'Grid' },
  { value: 'glow', label: 'Glow' },
  { value: 'plain', label: 'Plain' },
];
const themes: readonly { value: StageTheme; label: string }[] = [
  { value: 'page', label: 'Auto' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

/** What every component has: the background, the theme and the room around it. */
export function ComponentLook({ control, hasWidth }: { control: StageControl; hasWidth: boolean }) {
  const { look, change } = control;
  return (
    <>
      <ChoiceSetting
        label="Background"
        options={backdrops}
        value={look.backdrop}
        onChange={(backdrop) => change({ backdrop })}
      />
      <ChoiceSetting
        label="Theme"
        options={themes}
        value={look.theme}
        onChange={(theme) => change({ theme })}
      />
      {hasWidth && (
        <RangeSetting
          label="Room"
          min={40}
          max={100}
          step={5}
          unit="%"
          value={look.width}
          onChange={(width) => change({ width })}
        />
      )}
    </>
  );
}
