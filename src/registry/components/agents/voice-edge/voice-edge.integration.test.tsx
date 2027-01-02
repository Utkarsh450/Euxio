import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { VoiceEdge } from './voice-edge.component';

it('keeps what is inside, and says what goes on', async () => {
  const { container, rerender } = render(
    <VoiceEdge state="listening" className="p-4">
      <button type="button">Stop</button>
    </VoiceEdge>,
  );
  expect((await axe.run(container)).violations).toEqual([]);
  expect(container.firstChild).toHaveClass('p-4');
  expect(screen.getByRole('button', { name: 'Stop' })).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('Listening');
  rerender(
    <VoiceEdge
      state="done"
      words={{ idle: '', listening: '', thinking: '', speaking: '', done: 'Booked' }}
    />,
  );
  expect(screen.getByRole('status')).toHaveTextContent('Booked');
});
