import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { ExpandingSearch } from './expanding-search.component';
import type { SearchResult } from './expanding-search.types';

const all: SearchResult[] = [
  { id: 'deploys', label: 'Deploys' },
  { id: 'design', label: 'Design review' },
];
type Find = (query: string, options: { signal: AbortSignal }) => Promise<readonly SearchResult[]>;
const find: Find = (query) =>
  Promise.resolve(all.filter(({ label }) => label.toLowerCase().includes(query)));

function setup(onSearch: Find = find) {
  const search = vi.fn<Find>(onSearch);
  const onSelect = vi.fn<(result: SearchResult) => void>();
  const view = render(
    <ExpandingSearch onSearch={search} onSelect={onSelect} delay={10} data-testid="field" />,
  );
  return { search, onSelect, ...view };
}
const open = () => userEvent.click(screen.getByRole('button', { name: 'Search' }));
const field = () => screen.getByRole('combobox', { name: 'Search' });

describe('ExpandingSearch', () => {
  it('opens, searches and chooses with the keyboard', async () => {
    const { onSelect } = setup();
    await open();
    expect(field()).toHaveFocus();
    await userEvent.keyboard('de');
    expect(await screen.findAllByRole('option')).toHaveLength(2);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Design review');
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(all[1]);
    expect(screen.getByRole('button', { name: 'Search' })).toHaveFocus();
  });

  it('chooses with a click', async () => {
    const { onSelect } = setup();
    await open();
    await userEvent.keyboard('dep');
    await userEvent.click(await screen.findByRole('option', { name: 'Deploys' }));
    expect(onSelect).toHaveBeenCalledWith(all[0]);
  });

  it('explains when nothing is found', async () => {
    setup();
    await open();
    await userEvent.keyboard('zzz');
    expect(await screen.findByText('No results for “zzz”')).toBeVisible();
  });

  it('shows an error and tries again', async () => {
    const { search } = setup();
    search.mockRejectedValueOnce(new Error('Offline'));
    await open();
    // Both letters at once: on a busy computer, the first one alone would use up the failure.
    await userEvent.paste('de');
    await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));
    expect(await screen.findAllByRole('option')).toHaveLength(2);
  });

  it('cancels an older search, so late answers never win', async () => {
    const signals: AbortSignal[] = [];
    const { search } = setup((query, { signal }) => {
      signals.push(signal);
      return query === 'd' ? new Promise(() => {}) : find(query, { signal });
    });
    await open();
    await userEvent.keyboard('d');
    await waitFor(() => expect(search).toHaveBeenCalledOnce());
    await userEvent.keyboard('ep');
    expect(await screen.findAllByRole('option')).toHaveLength(1);
    expect(signals[0]?.aborted).toBe(true);
  });

  it('clears first, then closes, with Escape', async () => {
    setup();
    await open();
    await userEvent.keyboard('de{Escape}');
    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Search' })).toHaveFocus();
  });

  it('keeps typed text when clicking away, and closes when empty', async () => {
    setup();
    await open();
    await userEvent.keyboard('de');
    await screen.findAllByRole('option');
    await userEvent.click(document.body);
    expect(field()).toHaveValue('de');
    await waitFor(() => expect(screen.queryByRole('option')).not.toBeInTheDocument());
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    await userEvent.click(document.body);
    expect(screen.getByRole('button', { name: 'Search' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
    await open();
    await userEvent.keyboard('de');
    await screen.findAllByRole('option');
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
