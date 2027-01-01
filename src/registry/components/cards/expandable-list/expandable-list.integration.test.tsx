import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { ExpandableList } from './expandable-list.component';

const items = [
  { id: 'peak', title: 'Peak', subtitle: 'Print', details: 'First light' },
  { id: 'ink', title: 'Ink', details: 'One drop' },
];
const row = (name: RegExp) => screen.getByRole('button', { name });

describe('ExpandableList', () => {
  it('opens one row at a time with the keyboard', async () => {
    render(<ExpandableList items={items} />);
    row(/Peak/).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('First light')).toBeInTheDocument();
    await userEvent.tab();
    await userEvent.keyboard(' ');
    expect(row(/Peak/)).toHaveAttribute('aria-expanded', 'false');
    expect(row(/Ink/)).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(screen.queryByText('First light')).not.toBeInTheDocument());
  });

  it('ends in the state of the last click', async () => {
    render(<ExpandableList items={items} />);
    for (let click = 0; click < 5; click += 1) await userEvent.click(row(/Peak/));
    expect(row(/Peak/)).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('First light')).toBeInTheDocument();
  });

  it('lets a parent decide which row is open', async () => {
    const onOpenChange = vi.fn<(id: string | null) => void>();
    const { rerender } = render(
      <ExpandableList items={items} openId={null} onOpenChange={onOpenChange} />,
    );
    await userEvent.click(row(/Peak/));
    expect(onOpenChange).toHaveBeenCalledWith('peak');
    expect(row(/Peak/)).toHaveAttribute('aria-expanded', 'false');
    rerender(<ExpandableList items={items} openId="peak" onOpenChange={onOpenChange} />);
    expect(row(/Peak/)).toHaveAttribute('aria-expanded', 'true');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<ExpandableList items={items} defaultOpenId="peak" />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
