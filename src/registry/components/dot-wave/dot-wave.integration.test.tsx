import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { DotWave } from './dot-wave.component';

function Card() {
  const [live, setLive] = useState(false);
  const [count, setCount] = useState(0);
  return (
    <DotWave state={live ? 'live' : 'ready'}>
      <button type="button" onClick={() => setLive(!live)}>
        {live ? 'Roll back' : 'Ship'}
      </button>
      <button type="button" onClick={() => setCount(count + 1)}>
        Count {count}
      </button>
    </DotWave>
  );
}

it('shows only the new content, and hands the focus on', async () => {
  const { container } = render(<Card />);
  await userEvent.click(screen.getByRole('button', { name: 'Ship' }));
  expect(screen.queryByRole('button', { name: 'Ship' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Roll back' })).toHaveFocus();
  expect(container.querySelectorAll('[data-layer]')).toHaveLength(1);
  expect((await axe.run(container)).violations).toEqual([]);
});

it('runs no wave when the same content only changes a little', async () => {
  render(<Card />);
  const count = screen.getByRole('button', { name: 'Count 0' });
  await userEvent.click(count);
  // The very same button, so nothing was built again.
  expect(count).toHaveTextContent('Count 1');
});
