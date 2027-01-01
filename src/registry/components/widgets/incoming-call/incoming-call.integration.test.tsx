import { act, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, expect, it, vi } from 'vitest';
import { IncomingCall } from './incoming-call.component';

const button = (name: string) => screen.getByRole('button', { name });
afterEach(() => {
  vi.useRealTimers();
});

it('answers, counts the seconds and hangs up', () => {
  vi.useFakeTimers();
  const onAnswer = vi.fn<() => void>();
  const onEnd = vi.fn<(seconds: number) => void>();
  render(
    <IncomingCall name="Mina" photo="/a.webp" kind="Call" onAnswer={onAnswer} onEnd={onEnd} />,
  );
  fireEvent.click(button('Answer'));
  expect(onAnswer).toHaveBeenCalledOnce();
  act(() => {
    vi.advanceTimersByTime(3000);
  });
  expect(screen.getByText('0:03')).toBeInTheDocument();
  fireEvent.click(button('Hang up'));
  expect(onEnd).toHaveBeenCalledExactlyOnceWith(3);
  expect(screen.getByRole('status')).toHaveTextContent('Call ended');
  fireEvent.click(button('Call back'));
  expect(button('Answer')).toBeInTheDocument();
});

it('can be declined, and is accessible', async () => {
  const onEnd = vi.fn<(seconds: number) => void>();
  const { container } = render(
    <IncomingCall name="Mina" photo="/a.webp" kind="Call" onEnd={onEnd} />,
  );
  expect((await axe.run(container)).violations).toEqual([]);
  fireEvent.click(button('Reject call'));
  expect(onEnd).toHaveBeenCalledExactlyOnceWith(0);
});
