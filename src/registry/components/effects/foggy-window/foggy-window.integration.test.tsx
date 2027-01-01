import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { FoggyWindow } from './foggy-window.component';

it('keeps a real picture under the glass', async () => {
  const { container, rerender, unmount } = render(
    <FoggyWindow src="/a.webp" alt="A garden" className="h-60" id="window" />,
  );
  expect(screen.getByRole('img', { name: 'A garden' })).toHaveAttribute('src', '/a.webp');
  expect(container.firstChild).toHaveClass('h-60');
  expect(container.firstChild).toHaveAttribute('id', 'window');
  expect((await axe.run(container)).violations).toEqual([]);
  rerender(<FoggyWindow src="/b.webp" alt="A street" brush={20} heal={0} drops={false} />);
  expect(screen.getByRole('img', { name: 'A street' })).toHaveAttribute('src', '/b.webp');
  expect(unmount).not.toThrow();
});
