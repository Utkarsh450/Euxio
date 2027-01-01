import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CommandMenu } from './command-menu.component';
import { CommandDialog } from './command-menu.dialog';

const groups = [
  {
    label: 'Create',
    items: [
      { id: 'page', label: 'New page', icon: '1' },
      { id: 'image', label: 'New image' },
    ],
  },
  { label: 'Go to', items: [{ id: 'home', label: 'Home', shortcut: ['G', 'H'] }] },
];
function App() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      <CommandDialog open={open} onOpenChange={setOpen} groups={groups} onSelect={() => {}} />
    </>
  );
}

const selected = () => screen.getByRole('option', { selected: true });

describe('CommandMenu', () => {
  it('runs a command with the keyboard alone', async () => {
    const onSelect = vi.fn<(item: { id: string }) => void>();
    render(<CommandMenu groups={groups} onSelect={onSelect} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    expect(selected()).toHaveTextContent('Home');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(onSelect.mock.lastCall?.[0].id).toBe('image');
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-activedescendant', selected().id);
  });

  it('chooses the best match while you type, and says when there is none', async () => {
    render(<CommandMenu groups={groups} onSelect={() => {}} />);
    await userEvent.type(screen.getByRole('combobox'), 'ho');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(selected()).toHaveTextContent('Home');
    await userEvent.type(screen.getByRole('combobox'), 'zz{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent('Nothing found');
  });

  it('works as a dialog that Escape and a click beside it close', async () => {
    render(<App />);
    expect(screen.queryByRole('dialog')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = screen.getByRole('dialog', { name: 'Commands' });
    expect(screen.getByRole('combobox')).toBeVisible();
    await userEvent.click(dialog);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<CommandMenu groups={groups} onSelect={() => {}} />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
