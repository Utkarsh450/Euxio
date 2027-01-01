import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { VoiceThreads } from './voice-threads.component';

it('says what it is doing, in your own words too', async () => {
  const { container, rerender } = render(<VoiceThreads state="listening" className="size-40" />);
  expect(screen.getByRole('status')).toHaveTextContent('Listening');
  expect(container.firstChild).toHaveClass('size-40');
  expect((await axe.run(container)).violations).toEqual([]);
  const words = { idle: 'Bereit', listening: 'Hört zu', thinking: 'Denkt', speaking: 'Spricht' };
  rerender(<VoiceThreads state="thinking" words={words} />);
  expect(screen.getByRole('status')).toHaveTextContent('Denkt');
});
