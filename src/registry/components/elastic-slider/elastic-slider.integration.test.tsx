import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ElasticSlider } from './elastic-slider.component';

const slider = () => screen.getByRole('slider', { name: 'Volume' });

function Volume({ step = 1, disabled = false }: { step?: number; disabled?: boolean }) {
  const [value, setValue] = useState(20);
  return (
    <ElasticSlider
      label="Volume"
      value={value}
      onValueChange={setValue}
      step={step}
      disabled={disabled}
      formatValue={(now) => `${now}%`}
    />
  );
}

function area(container: HTMLElement) {
  const found = container.querySelector('[data-slider-area]');
  if (!found) throw new Error('No slider area');
  vi.spyOn(found, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 44));
  return found;
}

describe('ElasticSlider', () => {
  afterEach(() => vi.restoreAllMocks());

  it('is a real slider that reads its value aloud', () => {
    render(<Volume />);
    expect(slider()).toHaveValue('20');
    fireEvent.change(slider(), { target: { value: 45 } });
    expect(slider()).toHaveAttribute('aria-valuetext', '45%');
  });

  it('follows the pointer in steps and stops at the ends', async () => {
    const { container } = render(<Volume step={25} />);
    const bar = area(container);
    fireEvent.pointerDown(bar, { button: 0, clientX: 104 });
    expect(slider()).toHaveValue('50');
    fireEvent.pointerMove(bar, { clientX: 900 });
    expect(slider()).toHaveValue('100');
    fireEvent.pointerMove(bar, { clientX: -900 });
    expect(slider()).toHaveValue('0');
    fireEvent.pointerUp(bar);
    fireEvent.pointerMove(bar, { clientX: 100 });
    expect(slider()).toHaveValue('0');
    const stretched = container.querySelector<HTMLElement>('[data-slider-bar]');
    await waitFor(() => expect(stretched?.style.transform).toMatch(/^(none|)$/));
  });

  it('does not move while disabled', () => {
    const { container } = render(<Volume disabled />);
    fireEvent.pointerDown(area(container), { button: 0, clientX: 150 });
    expect(slider()).toHaveValue('20');
    expect(slider()).toBeDisabled();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Volume />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
