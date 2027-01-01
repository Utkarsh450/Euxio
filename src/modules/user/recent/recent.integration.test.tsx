import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';
import { useRecent, useVisit } from './index';
import { RECENT_STORAGE_KEY } from './recent.list';
import { useRecentStore } from './recent.store';

function Page({ slug }: { slug?: string }) {
  useVisit(slug);
  const { slugs, clear } = useRecent();
  return (
    <button type="button" onClick={clear}>
      {slugs.join(' ') || 'nothing'}
    </button>
  );
}

beforeEach(() => {
  localStorage.clear();
  act(() => {
    useRecentStore.setState(useRecentStore.getInitialState(), true);
  });
});

it('remembers visits in this browser until they are cleared', async () => {
  localStorage.setItem(
    RECENT_STORAGE_KEY,
    JSON.stringify({ state: { slugs: ['toast'] }, version: 0 }),
  );
  const { rerender } = render(<Page slug="dock" />);
  expect(screen.getByRole('button')).toHaveTextContent('dock toast');
  rerender(<Page slug="toast" />);
  expect(screen.getByRole('button')).toHaveTextContent('toast dock');
  expect(localStorage.getItem(RECENT_STORAGE_KEY)).toContain('["toast","dock"]');
  await userEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('button')).toHaveTextContent('nothing');
  expect(localStorage.getItem(RECENT_STORAGE_KEY)).not.toContain('dock');
});

it('counts nothing on other pages', () => {
  render(<Page />);
  expect(screen.getByRole('button')).toHaveTextContent('nothing');
});
