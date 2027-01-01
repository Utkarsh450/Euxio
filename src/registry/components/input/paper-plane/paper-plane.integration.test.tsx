import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { PaperPlane } from './paper-plane.component';
import type { PaperPlaneProps } from './paper-plane.types';

const field = () => screen.getByRole('textbox', { name: 'Write a note' });
const send = () => screen.getByRole('button', { name: 'Fold and send' });
const patient = { timeout: 4000 };

describe('PaperPlane', () => {
  it('sends the text, says so, and starts again empty', { timeout: 15_000 }, async () => {
    const onSend = vi.fn<PaperPlaneProps['onSend']>();
    render(<PaperPlane onSend={onSend} />);
    await userEvent.type(field(), '  Hello there ');
    await userEvent.click(send());
    expect(onSend).toHaveBeenCalledOnce();
    expect(onSend.mock.calls[0]?.[0].message).toBe('Hello there');
    expect(await screen.findByText('It is on its way', {}, patient)).toBeInTheDocument();
    const again = screen.getByRole('button', { name: 'Write another' });
    await waitFor(() => expect(again).toHaveFocus());
    await userEvent.click(again);
    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
  });

  it('unfolds again after a failure and keeps the text', async () => {
    render(<PaperPlane onSend={() => Promise.reject(new Error('No connection'))} />);
    await userEvent.type(field(), 'Hello');
    await userEvent.click(send());
    expect(await screen.findByRole('alert')).toHaveTextContent('No connection');
    expect(field()).toHaveValue('Hello');
    await waitFor(() => expect(field()).toHaveFocus());
  });

  it('does not send an empty letter', async () => {
    const onSend = vi.fn<PaperPlaneProps['onSend']>();
    render(<PaperPlane onSend={onSend} />);
    await userEvent.type(field(), '   ');
    await userEvent.click(send());
    expect(onSend).not.toHaveBeenCalled();
    expect(field()).toHaveFocus();
  });

  it('waits folded for a slow server', async () => {
    let arrive: (() => void) | undefined;
    render(
      <PaperPlane
        onSend={() =>
          new Promise((resolve) => {
            arrive = resolve;
          })
        }
      />,
    );
    await userEvent.type(field(), 'Hello');
    await userEvent.click(send());
    await new Promise((resolve) => {
      setTimeout(resolve, 1400);
    });
    expect(screen.queryByText('It is on its way')).toBeNull();
    arrive?.();
    expect(await screen.findByText('It is on its way', {}, patient)).toBeInTheDocument();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<PaperPlane onSend={() => {}} />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
