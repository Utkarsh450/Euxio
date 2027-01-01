import { ModelPicker } from '.';

export function Example() {
  return (
    <ModelPicker
      models={[{ id: 'a', name: 'A', text: 'Fast', speed: 5, skill: 2, price: '$1' }]}
      value="a"
      onValueChange={() => {}}
    />
  );
}
