import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { SignaturePad } from './signature-pad.component';
import type { Signature } from './signature-pad.types';

const pad = () => screen.getByRole('img');
function draw(from: number, to: number) {
  fireEvent.pointerDown(pad(), { button: 0, isPrimary: true, clientX: from, clientY: 20 });
  fireEvent.pointerMove(pad(), { isPrimary: true, clientX: to, clientY: 60 });
  fireEvent.pointerUp(pad());
}
function setup() {
  const onChange = vi.fn<(signature: Signature | null) => void>();
  return { onChange, ...render(<SignaturePad onChange={onChange} />) };
}

describe('SignaturePad', () => {
  it('draws strokes and undoes them one by one', async () => {
    const { onChange } = setup();
    draw(10, 90);
    draw(40, 120);
    expect(pad().querySelectorAll('path')).toHaveLength(2);
    expect(pad()).toHaveAccessibleName('Signature, signed');
    expect(onChange).toHaveBeenLastCalledWith({
      type: 'drawn',
      strokes: [expect.any(Array), expect.any(Array)],
    });
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole('button', { name: 'Clear' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('ignores moves without a press', () => {
    const { onChange } = setup();
    fireEvent.pointerMove(pad(), { isPrimary: true, clientX: 50, clientY: 50 });
    fireEvent.pointerUp(pad());
    expect(onChange).not.toHaveBeenCalled();
  });

  it('clears, and can be signed again before the ink is gone', async () => {
    const { onChange } = setup();
    draw(10, 90);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    draw(20, 70);
    await new Promise((resolve) => {
      setTimeout(resolve, 500);
    });
    expect(pad().querySelectorAll('path')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    await waitFor(() => expect(pad().querySelectorAll('path')).toHaveLength(0));
  });

  it('can be signed with only a keyboard', async () => {
    const { onChange } = setup();
    screen.getByRole('button', { name: 'Type instead' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('Mina');
    expect(onChange).toHaveBeenLastCalledWith({ type: 'typed', name: 'Mina' });
    await userEvent.click(screen.getByRole('button', { name: 'Draw instead' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('has no automatic accessibility violations in either mode', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
    await userEvent.click(screen.getByRole('button', { name: 'Type instead' }));
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
