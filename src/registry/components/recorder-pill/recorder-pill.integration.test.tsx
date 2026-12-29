import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { RecorderPill } from './recorder-pill.component';

it('starts and stops, and is quiet while it rests', async () => {
  const onChange = vi.fn<(recording: boolean) => void>();
  const props = {
    title: 'Podcast',
    seconds: 731,
    levels: [1, 1],
    onRecordingChange: onChange,
  } as const;
  const { container, rerender } = render(<RecorderPill {...props} recording />);
  expect(screen.getByText('12:11')).toBeInTheDocument();
  expect(container.querySelectorAll('[data-level] .opacity-20')).toHaveLength(0);
  await userEvent.click(screen.getByRole('button', { name: 'Stop recording' }));
  expect(onChange).toHaveBeenCalledExactlyOnceWith(false);
  rerender(<RecorderPill {...props} recording={false} />);
  expect(container.querySelectorAll('[data-level] .opacity-20')).toHaveLength(28);
  expect(screen.getByRole('button', { name: 'Record' })).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
