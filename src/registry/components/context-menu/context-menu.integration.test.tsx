import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContextMenu } from './context-menu.component';

function setup() {
  const onSelect = vi.fn<(id: string) => void>();
  const onOpen = vi.fn<() => void>();
  const item = (id: string) => ({ id, label: id, onSelect: () => onSelect(id) });
  const view = render(
    <ContextMenu
      label="Photo actions"
      items={[
        item('Copy'),
        { id: 'Move', label: 'Move', items: [item('Travel'), item('Work')] },
        { ...item('Delete'), disabled: true },
      ]}
    >
      <button type="button" onClick={onOpen}>
        Photo
      </button>
    </ContextMenu>,
  );
  return { onSelect, onOpen, ...view };
}
const photo = () => screen.getByRole('button', { name: 'Photo' });
const row = (name: string) => screen.getByRole('menuitem', { name });
const rightClick = () => fireEvent.contextMenu(photo(), { clientX: 40, clientY: 40 });

const isClosed = () => waitFor(() => expect(screen.queryByRole('menu')).toBeNull());

afterEach(() => {
  vi.useRealTimers();
});

describe('ContextMenu', () => {
  it('opens with a right click, runs the choice and gives the focus back', async () => {
    const { onSelect } = setup();
    expect(rightClick()).toBe(false);
    expect(screen.getByRole('menu', { name: 'Photo actions' })).toHaveFocus();
    await userEvent.click(row('Copy'));
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('Copy');
    expect(photo()).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('works with the keyboard, also in the submenu', async () => {
    const { onSelect } = setup();
    photo().focus();
    fireEvent.keyDown(photo(), { key: 'F10', shiftKey: true });
    expect(row('Copy')).toHaveFocus();
    await userEvent.keyboard('m');
    expect(row('Move')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowDown}');
    expect(row('Work')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(row('Move')).toHaveFocus();
    expect(row('Move')).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('Travel');
  });

  it('closes with Escape, a click elsewhere and scrolling, without choosing', async () => {
    const { onSelect } = setup();
    rightClick();
    await userEvent.keyboard('{Escape}');
    await isClosed();
    expect(photo()).toHaveFocus();
    rightClick();
    fireEvent.pointerDown(document.body);
    await isClosed();
    rightClick();
    fireEvent.scroll(window);
    await isClosed();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('does nothing for a disabled row', async () => {
    const { onSelect } = setup();
    rightClick();
    await userEvent.click(row('Delete'));
    expect(onSelect).not.toHaveBeenCalled();
    expect(row('Delete')).toHaveAttribute('aria-disabled', 'true');
  });

  it('opens after a long press, which is not a click, and not while scrolling', () => {
    vi.useFakeTimers();
    const { onOpen } = setup();
    const touch = { pointerType: 'touch', clientX: 40, clientY: 40 };
    fireEvent.pointerDown(photo(), touch);
    fireEvent.pointerMove(photo(), { ...touch, clientY: 80 });
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.queryByRole('menu')).toBeNull();
    fireEvent.pointerDown(photo(), touch);
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByRole('menu')).toBeInTheDocument();
    fireEvent.pointerUp(photo(), touch);
    fireEvent.click(photo());
    expect(onOpen).not.toHaveBeenCalled();
    fireEvent.click(photo());
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('has no automatic accessibility violations', async () => {
    setup();
    rightClick();
    const rules = { region: { enabled: false } };
    expect((await axe.run(document.body, { rules })).violations).toEqual([]);
  });
});
