import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { CitedAnswer } from './cited-answer.component';

const sources = [
  { title: 'Contract', site: 'Contract.pdf', quote: 'Twelve months' },
  { title: 'Help', site: 'help.acme.com', quote: 'By the day', href: 'https://example.com' },
];

it('shows the source of a number, and lights up the sentences of a source', async () => {
  const { container } = render(
    <CitedAnswer text="It runs a year. [1] Seats are credited. [2]" sources={sources} />,
  );
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Source 1, Contract.pdf' }));
  // It fades in.
  await vi.waitFor(() => expect(screen.getByText('Twelve months')).toBeVisible());
  expect(container.querySelector('[data-lit]')).toHaveTextContent('It runs a year.');

  const tab = screen.getByRole('button', { name: '2 help.acme.com' });
  await userEvent.click(tab);
  expect(container.querySelector('[data-lit]')).toHaveTextContent('Seats are credited.');
  expect(screen.getByRole('link', { name: 'Open Help' })).toHaveAttribute('rel', 'noreferrer');
  await userEvent.click(tab);
  expect(container.querySelector('[data-lit]')).toBeNull();
});

it('is only a text when there are no sources', () => {
  render(<CitedAnswer text="Hello. [1]" sources={[]} />);
  expect(screen.queryByRole('button')).toBeNull();
  expect(screen.queryByRole('list')).toBeNull();
});
