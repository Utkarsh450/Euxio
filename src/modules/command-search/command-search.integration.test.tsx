import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter, useLocation } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { CommandSearch } from './command-search.component';
import { useCommandSearchStore } from './command-search.store';

const items = [
  { slug: 'async-button', name: 'Async button', description: 'Loads and retries', topic: 'input' },
  { slug: 'file-upload', name: 'File upload', description: 'Progress and cancel', topic: 'input' },
  { slug: 'toast', name: 'Toast', description: 'Short messages', topic: 'feedback', isNew: true },
];
const topics = [
  { value: 'input', label: 'Forms' },
  { value: 'feedback', label: 'Feedback' },
];
const open = () => userEvent.click(screen.getByRole('button', { name: 'Search components' }));
const names = () => screen.queryAllByRole('option').map((option) => option.textContent);

function Location() {
  return <span data-testid="address">{useLocation().pathname}</span>;
}

function renderSearch() {
  return render(
    <MemoryRouter>
      <CommandSearch items={items} topics={topics} />
      <Location />
    </MemoryRouter>,
  );
}

describe('CommandSearch', () => {
  beforeEach(() => {
    localStorage.clear();
    act(() => {
      useCommandSearchStore.setState(useCommandSearchStore.getInitialState(), true);
    });
  });

  it('opens from the button and finds a component', async () => {
    renderSearch();
    await open();
    await userEvent.type(screen.getByRole('combobox'), 'upload');
    expect(screen.getAllByRole('option')).toHaveLength(1);

    await userEvent.click(screen.getByRole('option', { name: /file upload/i }));
    expect(screen.getByTestId('address')).toHaveTextContent('/components/file-upload');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each(['{Meta>}k{/Meta}', '{Control>}k{/Control}'])('toggles with %s', async (keys) => {
    renderSearch();
    await userEvent.keyboard(keys);
    expect(screen.getByRole('dialog')).toBeVisible();
    await userEvent.keyboard(keys);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens again when the shortcut is faster than the news of closing', async () => {
    renderSearch();
    await userEvent.keyboard('{Meta>}k{/Meta}');
    const dialog = screen.getByRole<HTMLDialogElement>('dialog');
    // The browser has closed it, but its event is still on the way.
    dialog.removeAttribute('open');
    await userEvent.keyboard('{Meta>}k{/Meta}');
    fireEvent(dialog, new Event('close'));
    expect(dialog).toBeVisible();
    expect(screen.getByRole('combobox')).toBeVisible();
  });

  it('chooses with the arrow keys and Enter', async () => {
    renderSearch();
    await open();
    const field = screen.getByRole('combobox');
    await userEvent.type(field, 'and');
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Async button');
    await userEvent.type(field, '{ArrowUp}');
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('File upload');
    await userEvent.type(field, '{ArrowDown}{ArrowDown}{Enter}');
    expect(screen.getByTestId('address')).toHaveTextContent('/components/file-upload');
  });

  it('starts with the newest, and chooses nothing for you', async () => {
    renderSearch();
    await open();
    expect(screen.getByText('Newest')).toBeVisible();
    expect(names()).toEqual(['Toast Feedback']);
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('dialog')).toBeVisible();
    await userEvent.keyboard('{ArrowRight}{Enter}');
    expect(screen.getByTestId('address')).toHaveTextContent('/components/toast');
  });

  it('shows what was viewed last, until it is cleared', async () => {
    const slugs = ['file-upload', 'toast', 'gone-since'];
    localStorage.setItem('recent-components', JSON.stringify({ state: { slugs }, version: 0 }));
    renderSearch();
    await open();
    expect(screen.getByText('Recently viewed')).toBeVisible();
    expect(names()).toEqual(['File upload Forms', 'Toast Feedback']);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByText('Newest')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
  });

  it('narrows the search to a category, and Backspace leaves it', async () => {
    renderSearch();
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'Forms 2' }));
    expect(names()).toHaveLength(2);
    const field = screen.getByRole('combobox');
    await userEvent.type(field, 'toast');
    expect(screen.getByRole('status')).toHaveTextContent('in this category');
    await userEvent.clear(field);
    await userEvent.type(field, '{Backspace}');
    expect(screen.getByRole('button', { name: 'Forms 2' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(names()).toEqual(['Toast Feedback']);
  });

  it('explains when nothing matches, and Enter does nothing', async () => {
    renderSearch();
    await open();
    await userEvent.type(screen.getByRole('combobox'), 'zebra{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent('Nothing matches “zebra”');
    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('starts empty after closing and opening again', async () => {
    renderSearch();
    await open();
    await userEvent.type(screen.getByRole('combobox'), 'toast');
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    await open();
    expect(screen.getByRole('combobox')).toHaveValue('');
    expect(names()).toEqual(['Toast Feedback']);
  });

  it('has no automatic accessibility violations while open', async () => {
    const { container } = renderSearch();
    await open();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
