import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { TestimonialWall } from './testimonial-wall.component';
import { testimonialWallMeta } from './testimonial-wall.meta';

/** Made-up guests of a made-up bakery. */
const testimonials = [
  {
    id: 'mira',
    words: 'I set an alarm for the fennel loaf. My family thinks I go running.',
    name: 'Mira',
    about: 'Lives upstairs',
  },
  {
    id: 'jon',
    words: 'They remembered my order after one visit.',
    name: 'Jon',
    about: 'Drives the 6:10 bus',
    picture: '/art/bloom.webp',
  },
  {
    id: 'asha',
    words:
      'The bread class was three hours of flour, laughing and one very flat baguette. I took it home anyway.',
    name: 'Asha',
    about: 'Saturday class',
    picture: '/art/photo-front.webp',
  },
  { id: 'leo', words: 'Warm paper bag. Cold morning. Perfect.', name: 'Leo', about: 'Nurse' },
  {
    id: 'inga',
    words: 'My son now asks for crusts. I have no idea how they did it.',
    name: 'Inga',
    about: 'Mother of two',
    picture: '/art/dunes.webp',
  },
  {
    id: 'tomas',
    words: 'Good coffee, better rye, and nobody minds if you stay for an hour.',
    name: 'Tomas',
    about: 'Writes here on Tuesdays',
  },
  {
    id: 'noor',
    words: 'I moved away two years ago and still come back for the buns.',
    name: 'Noor',
    about: 'Forty minutes by train',
    picture: '/art/peak.webp',
  },
  {
    id: 'emil',
    words: 'They said the oven was broken and gave me yesterday’s cake for free. Best Monday.',
    name: 'Emil',
    about: 'Student',
  },
  { id: 'sofi', words: 'The cardamom knot. That’s it.', name: 'Sofi', about: 'Regular' },
];

export function TestimonialWallDemo() {
  const [speed, setSpeed] = useState(24);
  const [playing, setPlaying] = useState(true);
  return (
    <DemoStage
      name={testimonialWallMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      fill
      settings={
        <RangeSetting
          label="Speed"
          min={4}
          max={80}
          step={4}
          unit="px/s"
          value={speed}
          onChange={setSpeed}
        />
      }
    >
      <TestimonialWall
        testimonials={testimonials}
        speed={speed}
        paused={!playing}
        className="h-full px-4"
      />
    </DemoStage>
  );
}
