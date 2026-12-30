import { act, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { expect, it, vi } from 'vitest';
import { mockScreen } from '@/shared/testing/mock-screen';
import { useLazyNear } from './use-lazy-near';

const Here = () => <p>Here</p>;
const load = vi.fn<() => Promise<{ default: typeof Here }>>(async () => ({ default: Here }));

function Card() {
  const { ref, Part } = useLazyNear(load);
  return (
    <div ref={ref}>
      <Suspense fallback={<p>Waiting</p>}>
        <Part />
      </Suspense>
    </div>
  );
}

it('downloads the component only once it comes near, and then stops watching', async () => {
  const view = mockScreen(false);
  render(<Card />);
  expect(screen.getByText('Waiting')).toBeInTheDocument();
  await act(async () => view.report(false));
  expect(load).not.toHaveBeenCalled();
  expect(view.watching()).toBe(1);
  await act(async () => view.report(true));
  expect(await screen.findByText('Here')).toBeInTheDocument();
  expect(load).toHaveBeenCalledOnce();
  expect(view.watching()).toBe(0);
});
