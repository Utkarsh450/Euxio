import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { setSounds } from '@/registry/core/sound';
import { SoundSwitch } from './sound-switch.component';
import { SoundSync } from './sound-sync.component';
import { SOUNDS_STORAGE_KEY, useSoundsStore } from './sounds.store';

vi.mock('@/registry/core/sound', () => ({
  playSound: vi.fn<() => void>(),
  setSounds: vi.fn<(on: boolean) => void>(),
}));
const show = () =>
  render(
    <>
      <SoundSync />
      <SoundSwitch />
    </>,
  );
const button = () => screen.getByRole('button', { name: 'Sounds' });

beforeEach(() => {
  window.localStorage.clear();
  useSoundsStore.setState({ on: true });
  vi.mocked(setSounds).mockClear();
});

it('is on at first, and remembers when it is turned off', async () => {
  const { unmount } = show();
  expect(button()).toHaveAttribute('aria-pressed', 'true');
  expect(setSounds).toHaveBeenLastCalledWith(true);
  await userEvent.click(button());
  expect(button()).toHaveAttribute('aria-pressed', 'false');
  expect(setSounds).toHaveBeenLastCalledWith(false);
  unmount();
  useSoundsStore.setState({ on: true });
  window.localStorage.setItem(SOUNDS_STORAGE_KEY, '{"state":{"on":false},"version":0}');
  show();
  expect(button()).toHaveAttribute('aria-pressed', 'false');
});

it('survives a broken entry', () => {
  window.localStorage.setItem(SOUNDS_STORAGE_KEY, '{"state":{"on":"maybe"},"version":0}');
  show();
  expect(button()).toHaveAttribute('aria-pressed', 'true');
});
