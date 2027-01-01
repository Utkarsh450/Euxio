import { CardStack } from '.';

const cards = ['One', 'Two', 'Three'].map((label) => ({
  id: label,
  label,
  content: <div className="size-full bg-primary" />,
}));

export function Example() {
  return <CardStack items={cards} aria-label="Cards" />;
}
