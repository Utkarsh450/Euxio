import { describe, expect, it } from 'vitest';
import { NOTE, placeNote, promptOf, withNote } from './pin-notes.logic';

const pins = [
  { target: 'Title', note: 'Larger' },
  { target: 'Buy', note: 'Green' },
];

describe('withNote', () => {
  it('adds, changes and removes, and keeps the order', () => {
    expect(withNote(pins, 'Price', ' Bold ')).toEqual([...pins, { target: 'Price', note: 'Bold' }]);
    expect(withNote(pins, 'Title', 'Smaller')).toEqual([
      { target: 'Title', note: 'Smaller' },
      pins[1],
    ]);
    expect(withNote(pins, 'Title', '  ')).toEqual([pins[1]]);
    expect(withNote(pins, 'Price', '')).toEqual(pins);
  });
});

const promptWith = (text: string) =>
  promptOf('Card', [{ target: 'A', note: 'x' }], () => ({ text, width: 1, height: 1 }));

describe('promptOf', () => {
  it('numbers the notes and says which part is meant', () => {
    const prompt = promptOf(
      'Card',
      [
        { target: 'Buy', note: 'Two\n lines' },
        { target: 'Gone', note: 'x' },
      ],
      (name) => (name === 'Buy' ? { text: ' Buy\n now ', width: 80.4, height: 40 } : null),
    );
    expect(prompt).toBe(
      '# Changes for Card\n\n## 1. Buy\n- Text: “Buy now”\n- Size: 80 × 40 px\n- Change: Two lines\n\n## 2. Gone\n- Change: x',
    );
  });
  it('cuts a long text and leaves out an empty one', () => {
    expect(promptWith('a'.repeat(90))).toContain(`“${'a'.repeat(59)}…”`);
    expect(promptWith(' ')).not.toContain('Text');
  });
});

describe('placeNote', () => {
  const room = { width: 320, height: 400 };
  it('goes below, above when there is no room, and never over the side', () => {
    const top = placeNote({ x: 0, y: 20, width: 40, height: 20 }, room);
    expect(top).toEqual({ left: 0, top: 50, from: 'top' });
    const bottom = placeNote({ x: 300, y: 350, width: 20, height: 20 }, room);
    expect(bottom).toEqual({ left: 320 - NOTE.width, top: 350 - 10 - NOTE.height, from: 'bottom' });
  });
  it('covers a part that fills everything', () => {
    expect(placeNote({ x: 0, y: 0, width: 320, height: 400 }, room).top).toBe(
      400 - NOTE.height - 10,
    );
  });
});
