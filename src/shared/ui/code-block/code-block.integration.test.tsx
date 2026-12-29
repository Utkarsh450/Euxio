import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { CodeBlock } from './index';

it('shows short code whole', async () => {
  const { container } = render(<CodeBlock label="Usage" code={'const a = 1;\n'} />);
  expect(screen.getByRole('region', { name: 'Usage' }).textContent).toBe('const a = 1;');
  expect(screen.queryByRole('button')).toBeNull();
  expect((await axe.run(container)).violations).toEqual([]);
});

it('folds long code until you ask for all of it', async () => {
  render(<CodeBlock label="Code" code={'x;\n'.repeat(80)} />);
  await userEvent.click(screen.getByRole('button', { name: 'Show all 80 lines' }));
  expect(screen.queryByRole('button')).toBeNull();
});
