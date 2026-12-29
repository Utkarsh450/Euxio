import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SeasonCap } from './season-cap.component';
import { SeasonToggle } from './season-toggle.component';
import { SeasonFall } from './season-fall.component';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const show = (date: string) => {
  vi.useFakeTimers({ now: new Date(date) });
  return render(
    <SeasonFall>
      <p>Content</p>
    </SeasonFall>,
  ).container.querySelector('[data-season-fall]');
};

it('adds snow in winter, hidden from screen readers', () => {
  expect(show('2027-01-10T12:00:00')).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByText('Content')).toBeVisible();
});

it('shows only the content the rest of the year', () => {
  expect(show('2027-07-10T12:00:00')).toBeNull();
  expect(screen.getByText('Content')).toBeVisible();
});

it('keeps settled snow out of the way of names and clicks', () => {
  render(
    <button type="button">
      <SeasonCap />
      Components
    </button>,
  );
  const button = screen.getByRole('button', { name: 'Components' });
  expect(button.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
  expect(button.querySelector('canvas')).toHaveClass('pointer-events-none');
});

it('keeps the content when a layout turns the snow off', () => {
  vi.useFakeTimers({ now: new Date('2027-01-10T12:00:00') });
  const view = render(
    <SeasonFall on>
      <input aria-label="Name" />
    </SeasonFall>,
  );
  const field = screen.getByLabelText('Name');
  expect(view.container.querySelector('[data-season-fall]')).not.toBeNull();
  view.rerender(
    <SeasonFall on={false}>
      <input aria-label="Name" />
    </SeasonFall>,
  );
  expect(view.container.querySelector('[data-season-fall]')).toBeNull();
  expect(screen.getByLabelText('Name')).toBe(field);
});

it('has a button to pause the snow, in winter only', () => {
  vi.useFakeTimers({ now: new Date('2027-01-10T12:00:00') });
  const { unmount } = render(<SeasonToggle className="" />);
  fireEvent.click(screen.getByRole('button', { name: 'Pause snow' }));
  fireEvent.click(screen.getByRole('button', { name: 'Play snow' }));
  expect(screen.getByRole('button', { name: 'Pause snow' })).toBeVisible();
  unmount();
  vi.setSystemTime(new Date('2027-07-10T12:00:00'));
  render(<SeasonToggle className="" />);
  expect(screen.queryByRole('button')).toBeNull();
});

it.each([
  ['2027-04-10T12:00:00', 'spring', 'petals'],
  ['2027-10-10T12:00:00', 'autumn', 'leaves'],
])('on %s it is %s, and %s fall', (date, season, name) => {
  vi.useFakeTimers({ now: new Date(date) });
  const { container } = render(
    <SeasonFall>
      <SeasonToggle className="" />
    </SeasonFall>,
  );
  expect(container.querySelector('[data-season-fall]')).toHaveAttribute('data-season-fall', season);
  fireEvent.click(screen.getByRole('button', { name: `Pause ${name}` }));
  fireEvent.click(screen.getByRole('button', { name: `Play ${name}` }));
});
