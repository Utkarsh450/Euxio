import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ReorderList } from './reorder-list.component';
import type { ReorderItem } from './reorder-list.types';

const songs: readonly ReorderItem[] = ['One', 'Two', 'Three'].map((label) => ({
  id: label,
  label,
}));
const handle = (name: string) => screen.getByRole('button', { name: new RegExp(`^Move ${name}`) });
const order = () => screen.getAllByRole('listitem').map((row) => row.textContent);

function Queue({ onChange }: { onChange?: (ids: string[]) => void }) {
  const [items, setItems] = useState(songs);
  return (
    <ReorderList
      label="Up next"
      items={items}
      onOrderChange={(next) => {
        setItems(next);
        onChange?.(next.map(({ id }) => id));
      }}
    />
  );
}

describe('ReorderList', () => {
  it('moves a row with the arrow keys, keeps the focus and says its new place', async () => {
    const onChange = vi.fn<(ids: string[]) => void>();
    render(<Queue onChange={onChange} />);
    handle('One').focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(order()).toEqual(['Two', 'One', 'Three']);
    expect(handle('One')).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('One is now 2 of 3');
    await userEvent.keyboard('{End}');
    expect(order()).toEqual(['Two', 'Three', 'One']);
    expect(handle('One')).toHaveFocus();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('does not report a move that goes nowhere', async () => {
    const onChange = vi.fn<(ids: string[]) => void>();
    render(<Queue onChange={onChange} />);
    handle('One').focus();
    await userEvent.keyboard('{ArrowUp}{Home}x');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('follows when the items change from outside', () => {
    const { rerender } = render(
      <ReorderList label="Up next" items={songs} onOrderChange={() => {}} />,
    );
    rerender(<ReorderList label="Up next" items={songs.slice(1)} onOrderChange={() => {}} />);
    expect(order()).toEqual(['Two', 'Three']);
  });

  it('explains how to move a row', () => {
    render(<Queue />);
    expect(handle('Two')).toHaveAccessibleDescription(/arrow keys/);
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Queue />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
