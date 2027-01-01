import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { Marquee } from './marquee.component';

function setup(onClick = vi.fn<() => void>()) {
  const view = render(
    <Marquee aria-label="Customers" className="mine">
      <button key="acme" type="button" onClick={onClick}>
        Acme
      </button>
      <button key="globex" type="button">
        Globex
      </button>
    </Marquee>,
  );
  return { ...view, onClick, row: screen.getByRole('group', { name: 'Customers' }) };
}

describe('Marquee', () => {
  it('has every item once for keyboards and screen readers', () => {
    const { row } = setup();
    const lists = [...row.querySelectorAll('ul')];
    expect(lists.filter((list) => !list.hasAttribute('inert'))).toHaveLength(1);
    expect(lists[0]?.querySelectorAll('li')).toHaveLength(2);
    for (const copy of lists.slice(1)) expect(copy).toHaveAttribute('aria-hidden', 'true');
  });

  it('keeps items working and passes events and classes on', async () => {
    const { row, onClick } = setup();
    fireEvent.pointerEnter(row);
    const first = row.querySelector('button');
    if (!first) throw new Error('No button');
    await userEvent.click(first);
    expect(onClick).toHaveBeenCalledOnce();
    expect(row).toHaveClass('mine');
    fireEvent.pointerLeave(row);
  });

  it('accepts no items at all', () => {
    expect(() => render(<Marquee>{[]}</Marquee>)).not.toThrow();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
