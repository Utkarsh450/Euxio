import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { DecodingText } from './decoding-text.component';

const wrong = (container: HTMLElement) => container.querySelectorAll('.absolute').length;

describe('DecodingText', () => {
  it('shows the finished text before anything plays', () => {
    const { container } = render(<DecodingText text="Access granted" />);
    expect(screen.getByText('Access granted')).toBeInTheDocument();
    expect(wrong(container)).toBe(0);
  });

  it('plays on hover, ends on the right text, and can play again', async () => {
    const { container } = render(
      <DecodingText text="Access granted" playOn="hover" duration={0.2} data-testid="text" />,
    );
    const text = screen.getByTestId('text');
    for (let round = 0; round < 2; round += 1) {
      await userEvent.unhover(text);
      await userEvent.hover(text);
      await waitFor(() => expect(wrong(container)).toBeGreaterThan(0));
      // Screen readers never hear the wrong letters.
      expect(screen.getByText('Access granted')).toBeInTheDocument();
      await waitFor(() => expect(wrong(container)).toBe(0));
    }
  });

  it('stops quietly when it leaves the page halfway', async () => {
    const { unmount } = render(<DecodingText text="Bye" playOn="hover" data-testid="text" />);
    await userEvent.hover(screen.getByTestId('text'));
    expect(unmount).not.toThrow();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<DecodingText text="Access granted" />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
