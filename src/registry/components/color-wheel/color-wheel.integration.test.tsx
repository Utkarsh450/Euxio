import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ColorWheel } from './color-wheel.component';

const onChange = vi.fn<(value: string) => void>();

function Picker({ start = '#FF0000' }: { start?: string }) {
  const [value, setValue] = useState(start);
  return (
    <ColorWheel
      label="Brand"
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onChange(next);
      }}
    />
  );
}
const hex = () => screen.getByRole('textbox', { name: 'Hex color' });
const slider = (name: string) => screen.getByRole('slider', { name });

/** jsdom has no layout, so the wheel gets a size of 200 pixels. */
function wheel(container: HTMLElement) {
  const found = container.querySelector<HTMLElement>('[data-wheel]');
  if (!found) throw new Error('No wheel');
  found.getBoundingClientRect = () => new DOMRect(0, 0, 200, 200);
  return found;
}

describe('ColorWheel', () => {
  it('takes the color under the pointer, also outside the wheel, until it is let go', () => {
    const { container } = render(<Picker />);
    const target = wheel(container);
    fireEvent.pointerDown(target, { button: 0, clientX: 200, clientY: 100 });
    expect(hex()).toHaveValue('#80FF00');
    fireEvent.pointerMove(target, { clientX: -300, clientY: 100 });
    expect(hex()).toHaveValue('#8000FF');
    fireEvent.pointerUp(target);
    fireEvent.pointerMove(target, { clientX: 100, clientY: 100 });
    expect(hex()).toHaveValue('#8000FF');
  });

  it('keeps the hue when the color goes through black', () => {
    render(<Picker start="#7C5CFF" />);
    fireEvent.change(slider('Brightness'), { target: { value: '0' } });
    expect(hex()).toHaveValue('#000000');
    fireEvent.change(slider('Brightness'), { target: { value: '100' } });
    expect(hex()).toHaveValue('#7C5CFF');
  });

  it('takes a typed color on Enter and says when it is wrong', async () => {
    render(<Picker />);
    await userEvent.clear(hex());
    await userEvent.type(hex(), '#zz{Enter}');
    expect(hex()).toHaveAttribute('aria-invalid', 'true');
    await userEvent.clear(hex());
    await userEvent.type(hex(), '0af{Enter}');
    expect(hex()).toHaveValue('#00AAFF');
    expect(onChange).toHaveBeenLastCalledWith('#00AAFF');
    await userEvent.type(hex(), 'nope');
    await userEvent.tab();
    expect(hex()).toHaveValue('#00AAFF');
  });

  it('changes with the keyboard sliders and the shades', async () => {
    render(<Picker />);
    fireEvent.change(slider('Hue'), { target: { value: '120' } });
    expect(hex()).toHaveValue('#00FF00');
    fireEvent.change(slider('Saturation'), { target: { value: '0' } });
    expect(hex()).toHaveValue('#FFFFFF');
    fireEvent.change(slider('Saturation'), { target: { value: '100' } });
    const shade = screen.getAllByRole('button', { name: /^Use #/ })[4];
    if (!shade) throw new Error('No shade');
    await userEvent.click(shade);
    expect(shade).toHaveAttribute('aria-pressed', 'true');
    expect(hex()).toHaveValue('#00A800');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Picker />);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
