import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { CoverFlow } from './cover-flow.component';

function setup() {
  const onIndexChange = vi.fn<(index: number) => void>();
  const items = ['Red', 'Green', 'Blue'].map((label) => ({ id: label, label, cover: label[0] }));
  const view = render(<CoverFlow label="Albums" items={items} onIndexChange={onIndexChange} />);
  return { onIndexChange, ...view };
}
const front = () => screen.getByRole('group');

describe('CoverFlow', () => {
  it('moves with the arrow keys and stops at the ends', async () => {
    const { onIndexChange } = setup();
    await userEvent.tab();
    expect(front()).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(onIndexChange).not.toHaveBeenCalled();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    expect(front()).toHaveAccessibleName('Blue, 3 of 3');
    expect(onIndexChange.mock.calls).toEqual([[1], [2]]);
  });

  it('brings a cover to the front with a click, or with its dot', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Green' }));
    expect(front()).toHaveAccessibleName('Green, 2 of 3');
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Green' }).style.transform).toContain(
        'translateX(0%)',
      ),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Show Blue' }));
    expect(screen.getByRole('button', { name: 'Blue' })).toHaveAttribute('aria-current', 'true');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
