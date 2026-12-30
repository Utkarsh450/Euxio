import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { AgentThinking } from './agent-thinking.component';

const thoughts = [
  { id: 'a', text: 'Only four answered.' },
  { id: 'b', text: 'Saturday works.' },
];

const button = () => screen.getByRole('button');

it('folds into one line at the end, and opens again', async () => {
  const { container, rerender } = render(<AgentThinking thoughts={thoughts} running seconds={3} />);
  expect(button()).toHaveAccessibleName('Thinking');
  expect(screen.getByText('Saturday works.')).toBeInTheDocument();
  rerender(<AgentThinking thoughts={thoughts} running={false} seconds={8} />);
  expect(button()).toHaveAccessibleName('Thought for 8 seconds');
  expect(screen.getByRole('status')).toHaveTextContent('Finished thinking after 8 seconds');
  const body = screen.getByText('Saturday works.').closest('[inert]');
  expect(body).not.toBeNull();
  await userEvent.click(button());
  expect(button()).toHaveAttribute('aria-expanded', 'true');
  expect(body).not.toHaveAttribute('inert');
  expect((await axe.run(container)).violations).toEqual([]);
});
