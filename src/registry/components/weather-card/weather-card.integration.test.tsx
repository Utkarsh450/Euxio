import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { WeatherCard } from './weather-card.component';

const days = [
  { id: 'mon', name: 'Monday', sky: 'sun', temperatures: [0, 23] },
  { id: 'tue', name: 'Tuesday', sky: 'snow', temperatures: [-4, -4] },
] as const;
const setup = () => render(<WeatherCard place="Bergen" days={days} />);
const time = () => screen.getByRole('slider', { name: 'Time of day' });

describe('WeatherCard', () => {
  it('changes the sky and the numbers with the day', async () => {
    const { container } = setup();
    expect(container.querySelector('[data-sky]')).toHaveAttribute('data-sky', 'sun');
    expect(screen.getByText('14')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Tuesday, Snow, -4 degrees' }));
    expect(container.querySelector('[data-sky]')).toHaveAttribute('data-sky', 'snow');
    expect(screen.getByText('-4')).toBeInTheDocument();
    expect(screen.getByText('Tuesday, 14:00')).toBeInTheDocument();
  });

  it('tells the temperature at any hour', () => {
    setup();
    fireEvent.change(time(), { target: { value: '6' } });
    expect(screen.getByText('Monday, 06:00')).toBeInTheDocument();
    expect(time()).toHaveAttribute('aria-valuetext', '06:00, 6 degrees');
  });

  it('can start with any day, and shows nothing without days', () => {
    const { rerender, container } = render(
      <WeatherCard place="Bergen" days={days} defaultDayId="tue" />,
    );
    expect(screen.getByRole('button', { name: /^Tuesday/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    rerender(<WeatherCard place="Bergen" days={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
