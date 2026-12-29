import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { NoticeDialog } from './notice-dialog.component';

it('opens, explains and closes', async () => {
  const { container } = render(
    <NoticeDialog title="Not yet" message="Coming later." label="GitHub" triggerClassName="">
      <svg aria-hidden />
    </NoticeDialog>,
  );
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'GitHub' }));
  expect(screen.getByRole('dialog', { name: 'Not yet' })).toHaveAccessibleDescription(
    'Coming later.',
  );
  expect((await axe.run(container)).violations).toEqual([]);

  await userEvent.click(screen.getByRole('button', { name: 'Got it' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
