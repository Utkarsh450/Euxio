import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { CreateMenu } from './create-menu.component';

function setup() {
  const onSelect = vi.fn<(id: string) => void>();
  const items = ['Page', 'Table', 'Folder'].map((label) => ({
    id: label,
    label,
    onSelect: () => onSelect(label),
  }));
  return { onSelect, ...render(<CreateMenu items={items} />) };
}
const trigger = () => screen.getByRole('button', { name: 'Create' });

describe('CreateMenu', () => {
  it('opens, runs the choice once and folds back', async () => {
    const { onSelect } = setup();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole('menuitem', { name: 'Table' }));
    expect(onSelect).toHaveBeenCalledExactlyOnceWith('Table');
    expect(trigger()).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('moves with the arrow keys and closes with Escape', async () => {
    const { onSelect } = setup();
    trigger().focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('menuitem', { name: 'Page' })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('menuitem', { name: 'Folder' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Table' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('can be reopened while it is still closing', async () => {
    setup();
    await userEvent.click(trigger());
    await userEvent.keyboard('{Escape}{Enter}');
    await new Promise((resolve) => {
      setTimeout(resolve, 600);
    });
    expect(screen.getByRole('menu')).toBeVisible();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    await userEvent.click(trigger());
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
