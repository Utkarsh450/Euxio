import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ShaderBackdrop } from './shader-backdrop.component';

const settings = { colors: ['#f00', '#0f0', '#00f'], speed: 1, values: {} } as const;

it('shows its content on a quiet gradient when there is no WebGL', () => {
  const { container, unmount } = render(
    <ShaderBackdrop {...settings} fragment="" className="h-40" data-testid="root">
      <p>Hello</p>
    </ShaderBackdrop>,
  );
  expect(screen.getByText('Hello')).toBeInTheDocument();
  expect(screen.getByTestId('root')).toHaveAttribute('data-plain');
  expect(screen.getByTestId('root')).toHaveClass('h-40', 'isolate');
  expect(container.querySelector('canvas')).toBeNull();
  expect(unmount).not.toThrow();
});
