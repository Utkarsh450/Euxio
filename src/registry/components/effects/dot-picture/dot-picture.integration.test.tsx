import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { DotPicture } from './dot-picture.component';
import { SIGNS } from './dot-picture.engine';

it('shows the real picture with a press, and hides it again', async () => {
  const onRevealedChange = vi.fn<(isRevealed: boolean) => void>();
  const { container } = render(
    <DotPicture src="/a.jpg" alt="A tulip" onRevealedChange={onRevealedChange} />,
  );
  expect((await axe.run(container)).violations).toEqual([]);
  const button = screen.getByRole('button', { name: /^A tulip/ });
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(button);
  expect(onRevealedChange.mock.calls).toEqual([[true], [false]]);
});

it('has as many signs as its shader looks for', () => {
  expect(SIGNS).toHaveLength(12);
  expect(new Set(SIGNS).size).toBe(12);
});
