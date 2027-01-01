import { PinNotes } from '.';

export function Example() {
  return (
    <PinNotes label="Card" pins={[]} onPinsChange={() => {}}>
      <p data-pin="Title">Hello</p>
    </PinNotes>
  );
}
