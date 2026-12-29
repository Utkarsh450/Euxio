import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TaskBoard } from './task-board.component';
import type { TaskBoardProps, TaskColumn } from './task-board.types';

const start: readonly TaskColumn[] = [
  {
    id: 'todo',
    title: 'To do',
    cards: [
      { id: 'a', title: 'Email' },
      { id: 'b', title: 'Icons' },
    ],
  },
  { id: 'done', title: 'Done', cards: [] },
];
function setup() {
  const onColumnsChange = vi.fn<TaskBoardProps['onColumnsChange']>();
  function Example() {
    const [columns, setColumns] = useState(start);
    return (
      <TaskBoard
        label="Launch"
        columns={columns}
        onColumnsChange={(next) => {
          onColumnsChange(next);
          setColumns(next);
        }}
      />
    );
  }
  return { onColumnsChange, ...render(<Example />) };
}
const handle = (title: string) => screen.getByRole('button', { name: `Move ${title}` });
const column = (name: string) => within(screen.getByRole('region', { name }));
const cards = (name: string) =>
  column(name)
    .queryAllByRole('button')
    .map((button) => button.getAttribute('aria-label'));

describe('TaskBoard', () => {
  it('moves a card to another column with the keyboard and keeps the focus on it', async () => {
    const { onColumnsChange } = setup();
    expect(column('Done').getByText('Nothing here')).toBeInTheDocument();
    handle('Email').focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('menuitem', { name: 'Move down' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(cards('Done')).toEqual(['Move Email']);
    expect(handle('Email')).toHaveFocus();
    expect(screen.getByText('Email moved to Done, position 1 of 1')).toBeInTheDocument();
    expect(onColumnsChange).toHaveBeenCalledOnce();
  });

  it('changes the order inside a column', async () => {
    setup();
    await userEvent.click(handle('Icons'));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Move up' }));
    expect(cards('To do')).toEqual(['Move Icons', 'Move Email']);
  });

  it('closes the menu with Escape without moving anything', async () => {
    const { onColumnsChange } = setup();
    await userEvent.click(handle('Email'));
    await userEvent.keyboard('{Escape}');
    expect(handle('Email')).toHaveFocus();
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    expect(onColumnsChange).not.toHaveBeenCalled();
  });

  it('puts a dragged card back when the drag is cancelled', async () => {
    const { onColumnsChange } = setup();
    const pointer = { pointerId: 1, isPrimary: true, button: 0, pointerType: 'mouse' };
    fireEvent.pointerDown(screen.getByText('Email'), { ...pointer, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(document, { ...pointer, clientX: 60, clientY: 90 });
    await userEvent.keyboard('{Escape}');
    fireEvent.pointerUp(document, { ...pointer, clientX: 60, clientY: 90 });
    await waitFor(() => expect(screen.getAllByText('Email')).toHaveLength(1));
    expect(cards('To do')).toEqual(['Move Email', 'Move Icons']);
    expect(onColumnsChange).not.toHaveBeenCalled();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    await userEvent.click(handle('Email'));
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
