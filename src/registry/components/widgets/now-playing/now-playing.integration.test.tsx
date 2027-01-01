import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { NowPlaying } from './now-playing.component';

it('plays, jumps and goes to other songs', async () => {
  const [onPlayingChange, onPositionChange, onNext] = [
    vi.fn<(playing: boolean) => void>(),
    vi.fn<(position: number) => void>(),
    vi.fn<() => void>(),
  ];
  const { container } = render(
    <NowPlaying
      title="Low Tide"
      artist="Radio"
      art="/a.webp"
      duration={215}
      position={83.5}
      playing
      onPlayingChange={onPlayingChange}
      onPositionChange={onPositionChange}
      onNext={onNext}
    />,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Pause' }));
  expect(onPlayingChange).toHaveBeenCalledExactlyOnceWith(false);
  const slider = screen.getByRole('slider', { name: 'Position' });
  expect(slider).toHaveAttribute('aria-valuetext', '1:23 of 3:35');
  fireEvent.change(slider, { target: { value: '120' } });
  expect(onPositionChange).toHaveBeenCalledExactlyOnceWith(120);
  await userEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(onNext).toHaveBeenCalledOnce();
  expect((await axe.run(container)).violations).toEqual([]);
});
