import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { ParticleSphere } from './particle-sphere.component';

it('stays behind what is on it', async () => {
  const onClick = vi.fn<() => void>();
  const { container } = render(
    <ParticleSphere>
      <button type="button" onClick={onClick}>
        Start
      </button>
    </ParticleSphere>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Start' }));
  expect(onClick).toHaveBeenCalledOnce();
  expect((await axe.run(container)).violations).toEqual([]);
});
