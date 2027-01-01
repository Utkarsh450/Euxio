import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { AgentOrb } from './agent-orb.component';

it('says what it is doing, in your own words too', async () => {
  const { container, rerender } = render(<AgentOrb state="thinking" className="size-20" />);
  expect(screen.getByRole('status')).toHaveTextContent('Thinking');
  expect(container.firstChild).toHaveClass('size-20');
  expect((await axe.run(container)).violations).toEqual([]);
  const words = {
    idle: 'Bereit',
    listening: 'Hört zu',
    thinking: 'Denkt',
    speaking: 'Spricht',
    done: 'Fertig',
  };
  rerender(<AgentOrb state="done" words={words} />);
  expect(screen.getByRole('status')).toHaveTextContent('Fertig');
});
