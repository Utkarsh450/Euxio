import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ImageCompare } from './image-compare.component';

const setup = () =>
  render(
    <ImageCompare
      data-testid="compare"
      before={<img src="a.png" alt="Old" />}
      after={<img src="b.png" alt="New" />}
    />,
  );
const slider = () => screen.getByRole('slider', { name: 'Compare Before and After' });

describe('ImageCompare', () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(0, 0, 200, 100),
    );
  });

  it('follows a drag that starts on the divider, without jumping', () => {
    setup();
    const area = screen.getByTestId('compare');
    fireEvent.pointerDown(area, { button: 0, clientX: 110 });
    fireEvent.pointerMove(area, { clientX: 111 });
    fireEvent.pointerMove(area, { clientX: 50 });
    return waitFor(() => expect(slider()).toHaveValue('20'));
  });

  it('glides to a click, and ignores moves after letting go', async () => {
    setup();
    const area = screen.getByTestId('compare');
    fireEvent.pointerDown(area, { button: 0, clientX: 180 });
    fireEvent.pointerUp(area);
    fireEvent.pointerMove(area, { clientX: 10 });
    await waitFor(() => expect(slider()).toHaveValue('90'));
  });

  it('adds up quick key presses and stops at the ends', async () => {
    setup();
    slider().focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    await waitFor(() => expect(slider()).toHaveAttribute('aria-valuetext', '65% Before'));
    await userEvent.keyboard('{End}{ArrowRight}');
    await waitFor(() => expect(slider()).toHaveValue('100'));
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
