import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { VanishingInput } from './vanishing-input.component';
import type { VanishingInputProps } from './vanishing-input.types';

const field = () => screen.getByRole('textbox', { name: 'Message' });
type Send = VanishingInputProps['onSend'];
const setup = (onSend: Send) =>
  render(<VanishingInput onSend={onSend} placeholders={['Ask me', 'Or this']} />);

/** A request that ends when the test says so. */
function later() {
  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

describe('VanishingInput', () => {
  it('sends trimmed text once, clears the field and says so', async () => {
    const sending = later();
    const onSend = vi.fn<Send>(() => sending.promise);
    setup(onSend);
    await userEvent.type(field(), '  Hello {Enter}{Enter}');
    expect(onSend).toHaveBeenCalledOnce();
    expect(onSend.mock.calls[0]?.[0]).toBe('Hello');
    expect(field()).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Sending' })).toBeDisabled();
    await act(async () => sending.resolve());
    expect(await screen.findByText('Sent')).toBeInTheDocument();
  });

  it('gives the text back when sending fails', async () => {
    setup(() => Promise.reject(new Error('No connection')));
    await userEvent.type(field(), 'Hello{Enter}');
    expect(await screen.findByText('No connection')).toBeInTheDocument();
    expect(field()).toHaveValue('Hello');
    expect(field()).toBeInvalid();
    await userEvent.type(field(), '!');
    expect(screen.queryByText('No connection')).not.toBeInTheDocument();
  });

  it('keeps newer text when an older one fails', async () => {
    const sending = later();
    setup(() => sending.promise);
    await userEvent.type(field(), 'Old{Enter}');
    await userEvent.type(field(), 'New');
    await act(async () => sending.reject(new Error('No connection')));
    expect(field()).toHaveValue('New');
  });

  it('cannot send nothing', async () => {
    const onSend = vi.fn<Send>();
    setup(onSend);
    await userEvent.type(field(), '   {Enter}');
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
  });

  it('stops the request when it leaves the page', async () => {
    let seen: AbortSignal | undefined;
    const { unmount } = setup((_text, signal) => {
      seen = signal;
      return new Promise<void>(() => {});
    });
    await userEvent.type(field(), 'Hello{Enter}');
    unmount();
    await waitFor(() => expect(seen?.aborted).toBe(true));
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup(() => {});
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
