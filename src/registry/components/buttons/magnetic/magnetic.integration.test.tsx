import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { Magnetic } from './magnetic.component';

it('leaves the button in it as it is', async () => {
  const user = userEvent.setup();
  const onClick = vi.fn<() => void>();
  const { container } = render(
    <Magnetic className="mt-2">
      <button type="button" onClick={onClick}>
        Talk
      </button>
    </Magnetic>,
  );
  await user.click(screen.getByRole('button', { name: 'Talk' }));
  expect(onClick).toHaveBeenCalledTimes(1);
  expect(container.firstChild).toHaveClass('mt-2');
  expect((await axe.run(container)).violations).toEqual([]);
});
