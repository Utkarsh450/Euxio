import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { SlideToConfirm } from './slide-to-confirm.component';

const slider = () => screen.getByRole('slider', { name: 'Slide to confirm' });
const slideTo = (value: number) => fireEvent.change(slider(), { target: { value } });

describe('SlideToConfirm', () => {
  it('confirms only at the very end, and only once', async () => {
    const onConfirm = vi.fn<() => Promise<void>>(() => Promise.resolve());
    render(<SlideToConfirm onConfirm={onConfirm} />);
    slideTo(90);
    expect(onConfirm).not.toHaveBeenCalled();
    slideTo(100);
    slideTo(100);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Confirmed'));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('explains a failure, slides back and can be tried again', async () => {
    const onConfirm = vi
      .fn<() => Promise<void>>()
      .mockRejectedValueOnce(new Error('Card declined'))
      .mockResolvedValueOnce();
    render(<SlideToConfirm onConfirm={onConfirm} />);
    slideTo(100);
    expect(await screen.findByRole('alert')).toHaveTextContent('Card declined');
    await waitFor(() => expect(slider()).toHaveValue('0'));
    slideTo(100);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Confirmed'));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('can be used again after a while', async () => {
    render(<SlideToConfirm onConfirm={() => {}} resetAfter={50} />);
    slideTo(100);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Confirmed'));
    await waitFor(() => expect(slider()).toHaveValue('0'));
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<SlideToConfirm onConfirm={() => {}} />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
