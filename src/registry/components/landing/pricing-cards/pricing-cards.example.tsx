import { PricingCards } from '.';

export function Example() {
  return (
    <PricingCards
      onChoose={() => {}}
      plans={[
        {
          id: 'a',
          name: 'A',
          text: 'For one',
          monthly: 6,
          yearly: 5,
          features: ['B'],
          action: 'Go',
        },
      ]}
    />
  );
}
