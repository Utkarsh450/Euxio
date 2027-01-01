import { Dock } from '.';

export function Example() {
  return <Dock items={[{ id: 'home', label: 'Home', icon: <span />, href: '/' }]} />;
}
