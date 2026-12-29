import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { GlowBorder } from './glow-border.component';

function setup() {
  const view = render(
    <GlowBorder data-testid="card" reach={50}>
      Hello
    </GlowBorder>,
  );
  const card = screen.getByTestId('card');
  card.getBoundingClientRect = () => new DOMRect(100, 100, 100, 100);
  const light = card.lastElementChild;
  if (!(light instanceof HTMLElement)) throw new Error('No light');
  return { ...view, light };
}
const strength = (light: HTMLElement) => Number(light.style.opacity);

describe('GlowBorder', () => {
  it('lights up near the pointer and goes dark when it leaves', async () => {
    const { light } = setup();
    expect(strength(light)).toBe(0);
    fireEvent.pointerMove(window, { clientX: 210, clientY: 150, pointerType: 'mouse' });
    await waitFor(() => expect(strength(light)).toBeGreaterThan(0.7), { timeout: 3000 });
    fireEvent.pointerMove(window, { clientX: 900, clientY: 900, pointerType: 'mouse' });
    await waitFor(() => expect(strength(light)).toBeLessThan(0.05), { timeout: 3000 });
  });

  it('ignores fingers', async () => {
    const { light } = setup();
    fireEvent.pointerMove(window, { clientX: 150, clientY: 150, pointerType: 'touch' });
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(strength(light)).toBe(0);
  });

  it('stops listening when it leaves the page', () => {
    const { unmount } = setup();
    const remove = vi.spyOn(window, 'removeEventListener');
    unmount();
    expect(remove.mock.calls.map(([type]) => type)).toContain('pointermove');
    remove.mockRestore();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
