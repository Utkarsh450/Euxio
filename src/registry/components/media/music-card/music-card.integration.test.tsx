import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { MusicCard } from './music-card.component';

function Player({ startPlaying = false }: { startPlaying?: boolean }) {
  const [playing, setPlaying] = useState(startPlaying);
  const [time, setTime] = useState(30);
  return (
    <MusicCard
      title="Slow Waves"
      artist="Coastline"
      cover={<img src="/cover.webp" alt="" />}
      duration={120}
      time={time}
      onTimeChange={setTime}
      playing={playing}
      onPlayingChange={setPlaying}
    />
  );
}

const position = () => screen.getByRole('slider', { name: 'Position in Slow Waves' });

function disc(container: HTMLElement) {
  const found = container.querySelector<HTMLElement>('[data-disc]');
  if (!found) throw new Error('No record');
  found.getBoundingClientRect = () => new DOMRect(0, 0, 100, 100);
  return found;
}

describe('MusicCard', () => {
  it('plays and pauses', async () => {
    render(<Player />);
    await userEvent.click(screen.getByRole('button', { name: 'Play Slow Waves' }));
    await userEvent.click(screen.getByRole('button', { name: 'Pause Slow Waves' }));
    expect(screen.getByRole('button', { name: 'Play Slow Waves' })).toBeInTheDocument();
  });

  it('says and changes the position', () => {
    render(<Player />);
    expect(position()).toHaveAttribute('aria-valuetext', '0:30 of 2:00');
    fireEvent.change(position(), { target: { value: '75' } });
    expect(position()).toHaveAttribute('aria-valuetext', '1:15 of 2:00');
  });

  it('moves the song when the record is turned by hand', () => {
    const { container } = render(<Player startPlaying />);
    const record = disc(container);
    fireEvent.pointerDown(record, { button: 0, clientX: 100, clientY: 50 });
    fireEvent.pointerMove(record, { clientX: 50, clientY: 100 });
    fireEvent.pointerMove(record, { clientX: 0, clientY: 50 });
    expect(position()).toHaveValue('36');
    fireEvent.pointerUp(record);
    fireEvent.pointerMove(record, { clientX: 50, clientY: 0 });
    expect(position()).toHaveValue('36');
  });

  it('cannot be turned while the record is in its sleeve', () => {
    const { container } = render(<Player />);
    const record = disc(container);
    fireEvent.pointerDown(record, { button: 0, clientX: 100, clientY: 50 });
    fireEvent.pointerMove(record, { clientX: 50, clientY: 100 });
    expect(position()).toHaveValue('30');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Player />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
