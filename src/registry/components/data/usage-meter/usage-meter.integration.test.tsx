import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { UsageMeter } from './usage-meter.component';

const parts = [
  { id: 'photos', label: 'Photos', value: 60 },
  { id: 'mail', label: 'Mail', value: 20 },
];
const gigabytes = (value: number) => `${value} GB`;
const meter = (total = 100) => (
  <UsageMeter label="Storage" parts={parts} total={total} format={gigabytes} />
);

describe('UsageMeter', () => {
  it('shows what is used and what is left', () => {
    render(meter());
    expect(screen.getByText('80 GB')).toBeInTheDocument();
    expect(screen.getByText('of 100 GB')).toBeVisible();
    expect(screen.getByText('20 GB left')).toBeVisible();
  });

  it('shows one part while pointed at, and keeps a clicked one', async () => {
    render(meter());
    const photos = screen.getByRole('button', { name: 'Photos, 60 GB' });
    await userEvent.hover(photos);
    expect(screen.getByText('60 GB')).toBeInTheDocument();
    await userEvent.unhover(photos);
    expect(screen.getByText('80 GB')).toBeInTheDocument();
    await userEvent.click(photos);
    await userEvent.unhover(photos);
    expect(photos).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('60 GB')).toBeInTheDocument();
  });

  it('says when the limit is passed', () => {
    render(meter(70));
    expect(screen.getByText('10 GB over the limit')).toBeVisible();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(meter());
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
