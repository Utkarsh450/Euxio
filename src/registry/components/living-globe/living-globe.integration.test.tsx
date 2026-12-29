import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { LivingGlobe } from './living-globe.component';

it('has a button for each place', async () => {
  const onSelect = vi.fn<(id: string) => void>();
  const places = [{ id: 'rio', label: 'Rio', note: '129', latitude: -23, longitude: -43 }];
  const { container } = render(
    <LivingGlobe label="Orders" places={places} onSelect={onSelect} className="w-60" />,
  );
  expect(screen.getByRole('region', { name: 'Orders' })).toHaveClass('w-60');
  await userEvent.click(screen.getByRole('button', { name: 'Rio 129' }));
  expect(onSelect).toHaveBeenCalledWith('rio');
  expect((await axe.run(container)).violations).toEqual([]);
});
