import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { LivePill } from './live-pill.component';

it('ends with a value or with a ring, and can change what it says', async () => {
  const pill = { icon: <svg />, accent: 'green' } as const;
  const { container, rerender } = render(
    <LivePill {...pill} label="Courier" title="Lens" value="3 min" />,
  );
  expect(screen.getByRole('article')).toHaveTextContent('CourierLens3 min');
  rerender(<LivePill {...pill} label="Backup" title="Photos" progress={0.5} />);
  expect(screen.getByText('Photos')).toBeInTheDocument();
  expect(screen.getByText('50%')).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
