import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DemoPlaceContext } from './demo-place';
import { DemoStage } from './demo-stage.component';
import { OutcomeSetting } from './outcome-setting.component';
import { RangeSetting } from './range-setting.component';
import { SelectSetting } from './select-setting.component';

const sizes = [
  { value: 5, label: 'Small' },
  { value: 30, label: 'Large' },
];

let panel: HTMLElement;
beforeEach(() => {
  vi.useFakeTimers();
  panel = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  vi.useRealTimers();
  panel.remove();
  Reflect.deleteProperty(document, 'elementFromPoint');
});

function show(onDown: () => void) {
  render(
    <DemoPlaceContext value={{ settings: panel }}>
      <DemoStage
        name="Ball"
        tryOut="press"
        settings={
          <RangeSetting label="Force" min={0} max={9} value={3} onChange={vi.fn<() => void>()} />
        }
      >
        <button type="button" onPointerDown={onDown}>
          Ball
        </button>
      </DemoStage>
    </DemoPlaceContext>,
  );
  const ball = screen.getByRole('button', { name: 'Ball' });
  Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: () => ball });
}

it('shows the demo in use once after a setting comes to rest', () => {
  const down = vi.fn<() => void>();
  show(down);
  const force = screen.getByRole('slider', { name: 'Force' });
  fireEvent.change(force, { target: { value: '5' } });
  act(() => {
    vi.advanceTimersByTime(200);
  });
  fireEvent.change(force, { target: { value: '7' } });
  expect(down).not.toHaveBeenCalled();
  act(() => {
    vi.advanceTimersByTime(1000);
  });
  expect(down).toHaveBeenCalledOnce();
});

it('reads a note as the description of a setting, not as its name', () => {
  render(<OutcomeSetting fails={false} onFailsChange={vi.fn<() => void>()} />);
  expect(screen.getByRole('checkbox', { name: 'Make it fail' })).toHaveAccessibleDescription(
    'The next try fails',
  );
});

it('gives back the value of a choice as it was, not as text', () => {
  const change = vi.fn<(value: number) => void>();
  render(<SelectSetting label="Size" options={sizes} value={5} onChange={change} />);
  fireEvent.change(screen.getByRole('combobox', { name: 'Size' }), { target: { value: '30' } });
  expect(change).toHaveBeenCalledWith(30);
});
