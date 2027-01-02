import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { LivingNav } from './living-nav.component';
import type { NavPlace } from './living-nav.types';

const places: NavPlace[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'news', label: 'News', icon: 'bell' },
];

it('says where you are, and tells its owner where you go', async () => {
  const onValueChange = vi.fn<(value: string) => void>();
  const { container } = render(<LivingNav places={places} onValueChange={onValueChange} />);
  expect((await axe.run(container)).violations).toEqual([]);
  const [home, news] = screen.getAllByRole('button');
  expect(home).toHaveAttribute('aria-current', 'page');
  fireEvent.click(home ?? container);
  fireEvent.click(news ?? container);
  expect(onValueChange.mock.calls).toEqual([['news']]);
  expect(news).toHaveAttribute('aria-current', 'page');
  expect(home).not.toHaveAttribute('aria-current');
});
