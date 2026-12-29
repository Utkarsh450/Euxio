import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { TreeTable } from './tree-table.component';
import type { TreeRow, TreeTableProps } from './tree-table.types';

const rows: readonly TreeRow[] = [
  { id: 'brand', name: 'Brand', cells: ['14 MB'], children: [{ id: 'logo', name: 'Logo' }] },
  { id: 'archive', name: 'Archive', cells: ['9 MB'], children: 'later' },
];
const old = [{ id: 'old', name: 'Plan 2024' }];
const row = (name: string | RegExp) => screen.getByRole('row', { name });

function setup(onLoad: NonNullable<TreeTableProps['onLoad']> = async () => old) {
  const load = vi.fn<NonNullable<TreeTableProps['onLoad']>>(onLoad);
  return {
    load,
    ...render(<TreeTable label="Files" columns={['Name', 'Size']} rows={rows} onLoad={load} />),
  };
}

describe('TreeTable', () => {
  it('opens and closes a row with a click', async () => {
    setup();
    await userEvent.click(row(/Brand/));
    expect(row(/Brand/)).toHaveAttribute('aria-expanded', 'true');
    expect(row('Logo')).toHaveAttribute('aria-level', '2');
    await userEvent.click(row(/Brand/));
    await waitFor(() => expect(screen.queryByText('Logo')).not.toBeInTheDocument());
  });

  it('works with only the keyboard, from one Tab stop', async () => {
    setup();
    await userEvent.tab();
    expect(row(/Brand/)).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(row('Logo')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(row(/Brand/)).toHaveFocus();
    expect(row(/Brand/)).toHaveAttribute('aria-expanded', 'false');
    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it('loads what is inside once, then remembers it', async () => {
    const { load } = setup();
    await userEvent.click(row(/Archive/));
    expect(await screen.findByText('Plan 2024')).toBeInTheDocument();
    await userEvent.click(row(/Archive/));
    await userEvent.click(row(/Archive/));
    expect(screen.getAllByText('Plan 2024')[0]).toBeInTheDocument();
    expect(load).toHaveBeenCalledOnce();
  });

  it('offers another try when loading fails, also by keyboard', async () => {
    const { load } = setup();
    load.mockRejectedValueOnce(new Error('You are offline.'));
    row(/Archive/).focus();
    await userEvent.keyboard('{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent('You are offline.');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    expect(row(/Archive/)).toHaveFocus();
    expect(await screen.findByText('Plan 2024')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });

  it('cancels loading when the row closes, and starts again later', async () => {
    const signals: AbortSignal[] = [];
    const { load } = setup((_row, { signal }) => {
      signals.push(signal);
      return new Promise(() => {});
    });
    await userEvent.click(row(/Archive/));
    expect(row(/Archive/)).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(row(/Archive/));
    expect(signals[0]?.aborted).toBe(true);
    expect(row(/Archive/)).toHaveAttribute('aria-busy', 'false');
    await userEvent.click(row(/Archive/));
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    await userEvent.click(row(/Brand/));
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
