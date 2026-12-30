import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { FloodButton } from './flood-button.component';

it('is a normal button that says its words once', async () => {
  const user = userEvent.setup();
  const onClick = vi.fn<() => void>();
  const onPointerEnter = vi.fn<() => void>();
  const { container } = render(
    <FloodButton onClick={onClick} onPointerEnter={onPointerEnter} className="h-14">
      Start
    </FloodButton>,
  );
  const button = screen.getByRole('button', { name: 'Start' });
  expect(button).toHaveClass('h-14');
  expect(button).toHaveAttribute('type', 'button');
  await user.click(button);
  await user.keyboard('{Enter}');
  expect(onClick).toHaveBeenCalledTimes(2);
  expect(onPointerEnter).toHaveBeenCalled();
  expect((await axe.run(container)).violations).toEqual([]);
});

it('is a link when it leads somewhere, and can be disabled as a button', () => {
  render(
    <>
      <FloodButton href="/docs">Docs</FloodButton>
      <FloodButton disabled>Later</FloodButton>
    </>,
  );
  expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
  expect(screen.getByRole('button', { name: 'Later' })).toBeDisabled();
});
