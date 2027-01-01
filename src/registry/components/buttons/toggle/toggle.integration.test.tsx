import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Toggle } from './toggle.component';
import type { ToggleProps } from './toggle.types';

const toggle = () => screen.getByRole('switch', { name: 'Alerts' });

function Alerts({ save }: { save?: ToggleProps['onCheckedChange'] }) {
  const [checked, setChecked] = useState(false);
  return (
    <Toggle
      label="Alerts"
      description="By email"
      checked={checked}
      onCheckedChange={async (next, options) => {
        await save?.(next, options);
        setChecked(next);
      }}
    />
  );
}

describe('Toggle', () => {
  it('flips with a click on its text and with the space bar', async () => {
    render(<Alerts />);
    await userEvent.click(screen.getByText('Alerts'));
    await waitFor(() => expect(toggle()).toBeChecked());
    await waitFor(() => expect(toggle()).toHaveAttribute('aria-busy', 'false'));
    toggle().focus();
    await userEvent.keyboard(' ');
    await waitFor(() => expect(toggle()).not.toBeChecked());
  });

  it('shows the new state while saving, and ignores more clicks', async () => {
    let finish: (() => void) | undefined;
    const save = vi.fn<() => Promise<void>>(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    render(<Alerts save={save} />);
    fireEvent.click(toggle());
    expect(toggle()).toBeChecked();
    expect(toggle()).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(toggle());
    expect(save).toHaveBeenCalledOnce();
    finish?.();
    await waitFor(() => expect(toggle()).toHaveAttribute('aria-busy', 'false'));
    expect(toggle()).toBeChecked();
  });

  it('flips back and explains when saving fails', async () => {
    render(<Alerts save={() => Promise.reject(new Error('No connection'))} />);
    fireEvent.click(toggle());
    expect(await screen.findByRole('alert')).toHaveTextContent('No connection');
    expect(toggle()).not.toBeChecked();
  });

  it('can be dragged, and the click after a drag does not flip it back', async () => {
    render(<Alerts />);
    fireEvent.pointerDown(toggle(), { button: 0, clientX: 0 });
    fireEvent.pointerMove(toggle(), { clientX: 20 });
    fireEvent.pointerUp(toggle());
    fireEvent.click(toggle());
    await waitFor(() => expect(toggle()).toHaveAttribute('aria-busy', 'false'));
    expect(toggle()).toBeChecked();
  });

  it('stays as it was after a short drag', () => {
    const save = vi.fn<() => void>();
    render(<Alerts save={save} />);
    fireEvent.pointerDown(toggle(), { button: 0, clientX: 0 });
    fireEvent.pointerMove(toggle(), { clientX: 6 });
    fireEvent.pointerUp(toggle());
    expect(save).not.toHaveBeenCalled();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Alerts />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
