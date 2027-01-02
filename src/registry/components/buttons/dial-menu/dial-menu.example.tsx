import { DialMenu } from '.';

const items = ['Copy', 'Share', 'Lock', 'Delete'].map((label) => ({
  id: label,
  label,
  icon: label.charAt(0),
}));

export function Example() {
  return <DialMenu items={items} onSelect={() => undefined} />;
}
