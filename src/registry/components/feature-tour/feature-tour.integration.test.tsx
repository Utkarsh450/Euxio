import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FeatureTour } from './feature-tour.component';

const steps = [
  { target: 'star', title: 'Keep it close', text: 'Star it.' },
  { target: 'share', title: 'Share a draft', text: 'Send a link.' },
];
function setup() {
  const onFinish = vi.fn<() => void>();
  const onStar = vi.fn<() => void>();
  function Example() {
    const [step, setStep] = useState<number | null>(null);
    return (
      <FeatureTour steps={steps} step={step} onStepChange={setStep} onFinish={onFinish}>
        <button type="button" data-tour="star" onClick={onStar}>
          Star
        </button>
        <button type="button" data-tour="share">
          Share
        </button>
        <button type="button" onClick={() => setStep(0)}>
          Start
        </button>
      </FeatureTour>
    );
  }
  return { onFinish, onStar, ...render(<Example />) };
}
const button = (name: string) => screen.getByRole('button', { name });
const card = () => screen.getByRole('dialog');
const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

describe('FeatureTour', () => {
  it('goes forward, back and to the end, in the same card', async () => {
    const { onFinish } = setup();
    await userEvent.click(button('Start'));
    const first = card();
    expect(first).toHaveFocus();
    expect(first).toHaveAccessibleName('Keep it close');
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
    await userEvent.click(button('Next'));
    expect(card()).toBe(first);
    expect(first).toHaveAccessibleName('Share a draft');
    expect(first).toHaveTextContent('2 of 2');
    await userEvent.click(button('Back'));
    expect(first).toHaveAccessibleName('Keep it close');
    expect(first).toHaveFocus();
    await userEvent.click(button('Next'));
    await userEvent.click(button('Done'));
    expect(onFinish).toHaveBeenCalledOnce();
    await waitFor(() => expect(button('Start')).toHaveFocus());
    await closed();
  });

  it('closes early with Escape or the cross, without counting as finished', async () => {
    const { onFinish } = setup();
    await userEvent.click(button('Start'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(button('Start')).toHaveFocus());
    await closed();
    await userEvent.click(button('Start'));
    await userEvent.click(button('Close'));
    await closed();
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('leaves the page usable while it is open', async () => {
    const { onStar } = setup();
    await userEvent.click(button('Start'));
    await userEvent.click(button('Star'));
    expect(onStar).toHaveBeenCalledOnce();
    expect(card()).toBeInTheDocument();
  });

  it('still shows the text when the element is missing', () => {
    render(
      <FeatureTour
        steps={[{ target: 'gone', title: 'Lost', text: 'Nothing here.' }]}
        step={0}
        onStepChange={() => {}}
      >
        Page
      </FeatureTour>,
    );
    expect(card()).toHaveAccessibleName('Lost');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    await userEvent.click(button('Start'));
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
