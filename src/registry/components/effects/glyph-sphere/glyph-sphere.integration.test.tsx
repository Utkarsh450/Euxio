import { act, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, expect, it, vi } from 'vitest';
import { GlyphSphere } from './glyph-sphere.component';

afterEach(() => vi.useRealTimers());

it('says one word after the other, and closes by itself', async () => {
  const { container } = render(<GlyphSphere words={['one', 'two']} />);
  expect((await axe.run(container)).violations).toEqual([]);
  vi.useFakeTimers();
  const ball = screen.getByRole('button');
  const said = screen.getByRole('status');
  expect(said).toBeEmptyDOMElement();
  fireEvent.click(ball);
  expect(said).toHaveTextContent('one');
  act(() => {
    vi.advanceTimersByTime(4000);
  });
  expect(said).toBeEmptyDOMElement();
  fireEvent.click(ball);
  expect(said).toHaveTextContent('two');
  fireEvent.click(ball);
  expect(said).toBeEmptyDOMElement();
});

it('lets its owner do something else with a press', () => {
  const onClick = vi.fn<(event: { preventDefault: () => void }) => void>((event) =>
    event.preventDefault(),
  );
  render(<GlyphSphere onClick={onClick} />);
  fireEvent.click(screen.getByRole('button'));
  expect(onClick).toHaveBeenCalledOnce();
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
});
