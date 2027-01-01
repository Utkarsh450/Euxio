import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { TiltCard, TiltLayer } from './tilt-card.component';

function setup() {
  const onBuy = vi.fn<() => void>();
  const view = render(
    <TiltCard data-testid="frame">
      <TiltLayer depth={40} data-testid="layer">
        <button type="button" onClick={onBuy}>
          Buy
        </button>
      </TiltLayer>
    </TiltCard>,
  );
  const frame = screen.getByTestId('frame');
  frame.getBoundingClientRect = () => new DOMRect(0, 0, 200, 100);
  const card = frame.firstElementChild;
  if (!(card instanceof HTMLElement)) throw new Error('No card');
  return { ...view, onBuy, frame, card, layer: screen.getByTestId('layer') };
}

describe('TiltCard', () => {
  it('leans and lifts its layers, then lies flat again', async () => {
    const { frame, card, layer } = setup();
    fireEvent.pointerMove(frame, { clientX: 200, clientY: 0, pointerType: 'mouse' });
    await waitFor(() => expect(card.style.transform).toMatch(/rotateY\([5-9]|rotateY\(1/));
    await waitFor(() => expect(layer.style.transform).toContain('translateZ'));
    fireEvent.pointerLeave(frame);
    await waitFor(() => expect(card.style.transform).toBe('none'), { timeout: 4000 });
  });

  it('stays flat under a finger, so scrolling looks calm', async () => {
    const { frame, card } = setup();
    fireEvent.pointerMove(frame, { clientX: 200, clientY: 0, pointerType: 'touch' });
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(card.style.transform).toBe('none');
  });

  it('keeps what is inside working', async () => {
    const { onBuy } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Buy' }));
    expect(onBuy).toHaveBeenCalledOnce();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
