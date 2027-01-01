import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { VoiceField } from './voice-field.component';

const shared = { level: () => 0.5, seconds: 65 };

it('has every word in the page, and can be stopped', async () => {
  const onListeningChange = vi.fn<(listening: boolean) => void>();
  const { container, rerender } = render(
    <VoiceField {...shared} text="" listening onListeningChange={onListeningChange} />,
  );
  expect(screen.getByText('Listening…')).toBeInTheDocument();
  expect(screen.getByText('1:05')).toBeInTheDocument();
  rerender(
    <VoiceField
      {...shared}
      text="call the bakery"
      listening
      onListeningChange={onListeningChange}
    />,
  );
  expect(container.querySelector('[aria-live]')).toHaveTextContent('call the bakery');
  await userEvent.click(screen.getByRole('button', { name: 'Stop listening' }));
  expect(onListeningChange).toHaveBeenCalledExactlyOnceWith(false);
  expect((await axe.run(container)).violations).toEqual([]);
});
