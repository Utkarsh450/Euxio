import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { SankeyChart } from './sankey-chart.component';

function setup() {
  return render(
    <SankeyChart
      label="Visitors"
      sources={[
        { id: 'a', label: 'Ads', color: '#3B82F6' },
        { id: 'b', label: 'Blog', color: '#EC4899' },
      ]}
      targets={[
        { id: 'x', label: 'Bought' },
        { id: 'y', label: 'Left' },
      ]}
      flows={[
        { from: 'a', to: 'x', value: 30 },
        { from: 'a', to: 'y', value: 10 },
        { from: 'b', to: 'x', value: 61 },
      ]}
      format={(value) => `${value} people`}
    />,
  );
}
const headline = () => screen.getByRole('figure').querySelector('p')?.textContent;
const title = () => screen.getByRole('figure').querySelector('figcaption')?.textContent;

describe('SankeyChart', () => {
  it('follows the stream under the pointer, then shows everything again', () => {
    const { container } = setup();
    expect(headline()).toBe('101 people');
    const stream = container.querySelector('[data-stream="a>y"]');
    if (!stream) throw new Error('No stream');
    fireEvent.pointerEnter(stream);
    expect(title()).toBe('Ads to Left');
    expect(headline()).toBe('10 people');
    fireEvent.pointerLeave(stream);
    expect(title()).toBe('Visitors');
  });

  it('tells about a bar with the keyboard, and keeps it after a click', async () => {
    setup();
    await userEvent.tab();
    expect(headline()).toBe('40 people');
    await userEvent.click(screen.getByRole('button', { name: /^Bought/ }));
    await userEvent.tab();
    await userEvent.tab();
    expect(headline()).toBe('91 people');
    await userEvent.click(screen.getByRole('button', { name: /^Bought/ }));
    await userEvent.tab();
    await userEvent.tab();
    expect(headline()).toBe('101 people');
  });

  it('lists every flow for screen readers', () => {
    setup();
    const list = screen.getByRole('list', { name: 'All flows' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(list).toHaveTextContent('Blog to Bought: 61 people');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
