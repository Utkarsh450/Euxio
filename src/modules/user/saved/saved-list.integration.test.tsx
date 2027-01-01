import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it } from 'vitest';
import { SavedList } from './saved-list.component';
import { useSavedStore } from './saved.store';

beforeEach(() => useSavedStore.setState({ slugs: [] }));

it('says what to do when nothing is saved', () => {
  render(<SavedList />, { wrapper: MemoryRouter });
  expect(screen.getByText(/Nothing saved yet/)).toBeVisible();
});

it('leads to what you saved, and lets you remove it', async () => {
  useSavedStore.setState({ slugs: ['dock', 'gone-by-now', 'toast'] });
  const { container } = render(<SavedList />, { wrapper: MemoryRouter });
  const list = within(screen.getByRole('list', { name: 'Saved components' }));
  expect(list.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
    '/components/dock',
    '/components/toast',
  ]);
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Save Dock' }));
  expect(screen.queryByRole('link', { name: 'Dock' })).toBeNull();
});
