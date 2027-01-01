import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { RibbedGlass } from './ribbed-glass.component';

it('keeps the normal picture where there is no WebGL', async () => {
  const { container } = render(<RibbedGlass src="/a.webp" alt="A tulip" className="h-40" />);
  expect(screen.getByRole('img', { name: 'A tulip' })).not.toHaveClass('opacity-0');
  expect((await axe.run(container)).violations).toEqual([]);
});
