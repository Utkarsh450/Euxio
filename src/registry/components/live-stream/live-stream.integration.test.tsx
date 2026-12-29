import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { LiveStream } from './live-stream.component';

it('shows who is watching now, and follows new numbers', async () => {
  const { container, rerender } = render(
    <LiveStream title="Launch" history={[1000, 1100]} peak={14_200} />,
  );
  expect(screen.getByRole('article', { name: 'Launch' })).toHaveTextContent('14.2k');
  expect(screen.getByText('1,100')).toBeInTheDocument();
  expect(screen.getByText(/\+100/)).toHaveTextContent(/^\+100 this hour\s*▲ 10\.0%$/);
  rerender(<LiveStream title="Launch" history={[1100, 900]} peak={14_200} />);
  expect(screen.getByText('900')).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
