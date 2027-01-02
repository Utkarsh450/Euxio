import { TileGallery } from '.';

const pictures = [
  { src: '/one.jpg', alt: 'A bay' },
  { src: '/two.jpg', alt: 'A lake' },
];

export function Example() {
  return <TileGallery pictures={pictures} />;
}
