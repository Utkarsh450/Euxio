import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { Dock } from './dock.component';

function setup() {
  const onSelect = vi.fn<() => void>();
  const view = render(
    <Dock
      label="Apps"
      current="mail"
      items={[
        { id: 'home', label: 'Home', icon: <svg />, href: '/home' },
        { id: 'mail', label: 'Mail', icon: <svg />, onSelect },
        { id: 'music', label: 'Music', icon: <svg />, onSelect },
      ]}
    />,
  );
  const bar = screen.getByRole('navigation', { name: 'Apps' }).firstElementChild;
  if (!(bar instanceof HTMLElement)) throw new Error('No bar');
  bar.getBoundingClientRect = () => new DOMRect(0, 0, 160, 60);
  return { ...view, onSelect, bar };
}
const width = (name: string) => Number.parseFloat(screen.getByLabelText(name).style.width);

describe('Dock', () => {
  it('has links and buttons, and marks the current one', async () => {
    const { onSelect } = setup();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/home');
    expect(screen.getByRole('button', { name: 'Mail' })).toHaveAttribute('aria-current', 'page');
    screen.getByRole('button', { name: 'Music' }).focus();
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledOnce();
  });

  it('grows the icon under the pointer the most, and comes to rest', async () => {
    const { bar } = setup();
    fireEvent.pointerMove(bar, { clientX: 80, pointerType: 'mouse' });
    await waitFor(() => expect(width('Mail')).toBeGreaterThan(68), { timeout: 3000 });
    expect(width('Mail')).toBeGreaterThan(width('Home'));
    fireEvent.pointerLeave(bar);
    await waitFor(() => expect(width('Mail')).toBeCloseTo(44, 0), { timeout: 3000 });
  });

  it('keeps its size under a finger', async () => {
    const { bar } = setup();
    fireEvent.pointerMove(bar, { clientX: 80, pointerType: 'touch' });
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(width('Mail')).toBe(44);
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
