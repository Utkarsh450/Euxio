import { act, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WordFlip } from './word-flip.component';

const words = ['faster', 'calmer', 'together'];
/** The hidden word that gives the box its size is always the current one. */
const current = (container: HTMLElement) => container.querySelector('.invisible')?.textContent;
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

describe('WordFlip', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('changes the word again and again', async () => {
    const { container } = render(<WordFlip words={words} every={1} />);
    expect(current(container)).toBe('faster');
    await wait(1000);
    expect(current(container)).toBe('calmer');
    await wait(1000);
    await wait(1000);
    expect(current(container)).toBe('faster');
  });

  it('waits while you point at it or it is paused', async () => {
    const { container, rerender } = render(<WordFlip words={words} every={1} data-testid="flip" />);
    fireEvent.pointerEnter(screen.getByTestId('flip'));
    await wait(3000);
    expect(current(container)).toBe('faster');
    fireEvent.pointerLeave(screen.getByTestId('flip'));
    await wait(1000);
    expect(current(container)).toBe('calmer');
    rerender(<WordFlip words={words} every={1} paused data-testid="flip" />);
    await wait(3000);
    expect(current(container)).toBe('calmer');
  });

  it('survives a shorter list and an empty one', async () => {
    const { container, rerender } = render(<WordFlip words={words} every={1} />);
    await wait(1000);
    await wait(1000);
    rerender(<WordFlip words={['alone']} every={1} />);
    expect(current(container)).toBe('alone');
    rerender(<WordFlip words={[]} every={1} />);
    expect(current(container)).toBe('');
  });

  it('gives screen readers every word at once', async () => {
    vi.useRealTimers();
    const { container } = render(
      <p>
        Ship <WordFlip words={words} />
      </p>,
    );
    expect(screen.getByText('faster, calmer, together')).toBeInTheDocument();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
