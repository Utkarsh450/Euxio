import { LivingNav, type NavPlace } from '.';

const places: NavPlace[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'news', label: 'News', icon: 'bell' },
  { value: 'me', label: 'Me', icon: 'person' },
];

export function Example() {
  return <LivingNav places={places} defaultValue="home" />;
}
