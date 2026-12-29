import { render, screen } from '@testing-library/react';
import { lazy } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { SafeLoad } from './safe-load.component';

const reportError = vi.hoisted(() => vi.fn<(error: unknown) => void>());
vi.mock('./error-reports.send', () => ({ reportError }));
afterEach(() => vi.restoreAllMocks());

const Missing = lazy(() => Promise.reject(new Error('Not downloaded')));
const Ready = lazy(() => Promise.resolve({ default: () => <p>Snow</p> }));

it('keeps the page and reports the problem when a part cannot be downloaded', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(
    <>
      <h1>Page</h1>
      <SafeLoad failed={<p>Try again</p>}>
        <Missing />
      </SafeLoad>
      <SafeLoad>
        <Missing />
      </SafeLoad>
    </>,
  );
  expect(await screen.findByText('Try again')).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Page' })).toBeVisible();
  expect(reportError).toHaveBeenCalledWith(new Error('Not downloaded'));
});

it('shows the placeholder first, then the part', async () => {
  render(
    <SafeLoad loading={<p>Loading</p>}>
      <Ready />
    </SafeLoad>,
  );
  expect(screen.getByText('Loading')).toBeVisible();
  expect(await screen.findByText('Snow')).toBeVisible();
  expect(screen.queryByText('Loading')).toBeNull();
});
