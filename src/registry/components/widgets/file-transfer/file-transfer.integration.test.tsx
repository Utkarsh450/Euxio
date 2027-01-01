import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { FileTransfer } from './file-transfer.component';

it('fills the bar and says when everything is sent', async () => {
  const { container, rerender } = render(
    <FileTransfer name="cut.mov" sent={500} total={1000} speed={50} />,
  );
  const bar = screen.getByRole('progressbar', { name: 'cut.mov' });
  expect(bar).toHaveAttribute('aria-valuenow', '50');
  expect(screen.getByText('10 s left')).toBeInTheDocument();
  rerender(<FileTransfer name="cut.mov" sent={4000} total={1000} speed={50} />);
  expect(bar).toHaveAttribute('aria-valuenow', '100');
  expect(screen.getByText('All done')).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
