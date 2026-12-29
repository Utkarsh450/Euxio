import { render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import { expect, it } from 'vitest';
import { TextSwap } from './text-swap.component';

it('shows the new words at once and takes the old ones away', async () => {
  const { rerender } = render(<TextSwap id="a">Reading</TextSwap>);
  rerender(<TextSwap id="b">Done</TextSwap>);
  expect(screen.getByText('Done')).toBeInTheDocument();
  await waitForElementToBeRemoved(() => screen.queryByText('Reading'));
});

it('ends with the last words, however quickly they change', async () => {
  const { rerender } = render(<TextSwap id="0">0</TextSwap>);
  for (let at = 1; at < 9; at += 1) rerender(<TextSwap id={`${at}`}>{at}</TextSwap>);
  await waitForElementToBeRemoved(() => screen.queryByText('0'));
  expect(await screen.findByText('8')).toBeInTheDocument();
});
