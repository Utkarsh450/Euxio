import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { Faq } from './faq.component';

const button = (name: RegExp) => screen.getByRole('button', { name });

it('opens one answer at a time, also with the keyboard', async () => {
  render(<Faq />);
  expect(button(/what is this/i)).toHaveAttribute('aria-expanded', 'true');
  await userEvent.click(button(/what does it cost/i));
  expect(button(/what is this/i)).toHaveAttribute('aria-expanded', 'false');
  expect(button(/what does it cost/i)).toHaveAttribute('aria-expanded', 'true');
  await userEvent.keyboard('{Enter}');
  expect(button(/what does it cost/i)).toHaveAttribute('aria-expanded', 'false');
});

it('has no automatic accessibility violations', async () => {
  const { container } = render(<Faq />);
  expect((await axe.run(container)).violations).toEqual([]);
});
