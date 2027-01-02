import { PhotoPlanet } from '.';

const pictures = [
  { src: '/one.jpg', alt: 'A bay' },
  { src: '/two.jpg', alt: 'A lake' },
  { src: '/three.jpg', alt: 'A road' },
];

export function Example() {
  return <PhotoPlanet pictures={pictures} className="h-96" />;
}
