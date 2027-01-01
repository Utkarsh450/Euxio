import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { ShowcaseDemo } from './showcase-demo.component';

vi.mock('@/registry/components/feedback/toast/toast.demo', () => ({
  ToastDemo: () => {
    throw new Error('broken');
  },
}));

it('keeps the other demos when one of them breaks', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  render(
    <>
      <ShowcaseDemo slug="toast" name="Toast stack" />
      <ShowcaseDemo slug="slide-to-confirm" name="Slide to confirm" />
    </>,
  );
  expect(await screen.findByRole('alert')).toHaveTextContent('Toast stack didn’t load');
  // The demo is downloaded first, which takes longer on a busy computer.
  expect(await screen.findByRole('slider', {}, { timeout: 8000 })).toBeInTheDocument();
}, 10_000);
