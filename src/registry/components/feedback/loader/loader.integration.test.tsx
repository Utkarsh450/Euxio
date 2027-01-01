import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { Loader } from './loader.component';

describe('Loader', () => {
  it.each(['cat', 'dots', 'ring', 'bars'] as const)(
    '%s tells screen readers what loads',
    async (variant) => {
      const { container } = render(<Loader variant={variant} label="Loading invoices" />);
      expect(screen.getByRole('status')).toHaveTextContent('Loading invoices');
      expect((await axe.run(container)).violations).toEqual([]);
    },
  );

  it('takes a size and passes other attributes on', () => {
    render(<Loader variant="ring" size={20} id="saving" className="text-destructive" />);
    const loader = screen.getByRole('status');
    expect(loader).toHaveStyle({ height: '20px' });
    expect(loader).toHaveAttribute('id', 'saving');
    expect(loader).toHaveClass('text-destructive');
  });
});
