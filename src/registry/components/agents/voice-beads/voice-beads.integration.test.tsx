import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { VoiceBeads } from './voice-beads.component';

it('says what the assistant does, and leaves the content alone', async () => {
  const { container, rerender } = render(<VoiceBeads state="listening">Ask me</VoiceBeads>);
  expect(screen.getByText('Ask me')).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('Listening');
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<VoiceBeads state="thinking">Ask me</VoiceBeads>);
  expect(screen.getByRole('status')).toHaveTextContent('Thinking');
});
