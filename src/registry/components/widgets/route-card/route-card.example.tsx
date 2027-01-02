import { RouteCard } from '.';

const legs = [
  { to: [0, 200], street: 'Harbour Street' },
  { to: [150, 200], street: 'Mill Lane' },
] as const;

export function Example() {
  return <RouteCard start={[0, 0]} legs={legs} travelled={60} minutes={4} arrival="14:32" />;
}
