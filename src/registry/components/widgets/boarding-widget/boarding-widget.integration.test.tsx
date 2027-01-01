import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { BoardingWidget } from './boarding-widget.component';

it('turns over, and reads only the side you see', async () => {
  const { container } = render(
    <BoardingWidget gate="C07" seat="14A" passenger="Mina" note="Soon" code="x" />,
  );
  const pass = screen.getByRole('button');
  expect(pass).toHaveAccessibleName(/C07/);
  expect(pass).not.toHaveAccessibleName(/14A/);
  await userEvent.click(pass);
  expect(pass).toHaveAttribute('aria-pressed', 'true');
  expect(pass).toHaveAccessibleName(/14A/);
  expect(pass).not.toHaveAccessibleName(/C07/);
  expect((await axe.run(container)).violations).toEqual([]);
});
