import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { RollingNumber } from './rolling-number.component';

const format = (value: number) => `$${value}`;

it('gives screen readers one whole, formatted number', () => {
  const { rerender } = render(<RollingNumber value={9} format={format} />);
  expect(screen.getByText('$9')).toBeInTheDocument();
  rerender(<RollingNumber value={10} format={format} />);
  expect(screen.getByText('$10')).toBeInTheDocument();
});
