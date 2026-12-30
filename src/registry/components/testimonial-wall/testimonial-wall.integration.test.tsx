import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { TestimonialWall } from './testimonial-wall.component';

const testimonials = [
  { id: 'a', words: 'Lovely bread.', name: 'Mira', about: 'Upstairs' },
  { id: 'b', words: 'Warm and quick.', name: 'Jon', picture: '/jon.webp' },
];

it('says everything once, although it is drawn more than once', async () => {
  const { container } = render(<TestimonialWall testimonials={testimonials} />);
  expect(screen.getByRole('region', { name: 'What people say' })).toBeInTheDocument();
  expect(screen.getAllByRole('figure')).toHaveLength(2);
  expect(container.querySelectorAll('figure').length).toBeGreaterThan(2);
  expect((await axe.run(container)).violations).toEqual([]);
});
