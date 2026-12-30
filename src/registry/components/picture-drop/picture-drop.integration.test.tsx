import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PictureDrop } from './picture-drop.component';
import type { DroppedPicture } from './picture-drop.types';

const picks = [{ src: '/a.webp', alt: 'Dunes' }];
const png = (name = 'cat.png') => new File(['x'], name, { type: 'image/png' });
const revoke = vi.fn<(address: string) => void>();
let made = 0;

beforeEach(() => {
  made = 0;
  revoke.mockClear();
  vi.stubGlobal(
    'URL',
    Object.assign(URL, {
      createObjectURL: () => `blob:${(made += 1)}`,
      revokeObjectURL: revoke,
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

function Cover({ onFile }: { onFile?: (file?: File) => void }) {
  const [value, setValue] = useState<DroppedPicture | null>(null);
  return (
    <PictureDrop
      label="Cover"
      value={value}
      picks={picks}
      maxSize={10}
      onValueChange={(next, file) => {
        setValue(next);
        onFile?.(file);
      }}
    />
  );
}

it('takes a chosen file, lets people remove it, and gives its address back', async () => {
  const onFile = vi.fn<(file?: File) => void>();
  const { container } = render(<Cover onFile={onFile} />);
  expect((await axe.run(container)).violations).toEqual([]);
  const file = png();
  await userEvent.upload(screen.getByLabelText('Choose Cover'), file);
  expect(onFile).toHaveBeenCalledExactlyOnceWith(file);
  expect(await screen.findByRole('img', { name: 'cat.png' })).toHaveAttribute('src', 'blob:1');
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(screen.getByRole('button', { name: 'Remove Cover' }));
  await vi.waitFor(() => expect(screen.queryByRole('img')).toBeNull());
  expect(revoke).toHaveBeenCalledExactlyOnceWith('blob:1');
});

it('takes a dropped file, and explains why it refuses another', async () => {
  render(<Cover />);
  const box = screen.getByLabelText('Choose Cover').parentElement!;
  fireEvent.dragOver(box);
  expect(screen.getByText('Let go')).toBeInTheDocument();
  fireEvent.drop(box, {
    dataTransfer: { files: [new File(['x'], 'a.pdf', { type: 'text/pdf' })] },
  });
  expect(screen.getByRole('alert')).toHaveTextContent('not a picture');
  fireEvent.drop(box, { dataTransfer: { files: [png('dog.png')] } });
  expect(await screen.findByRole('img', { name: 'dog.png' })).toBeInTheDocument();
  expect(screen.getByRole('alert')).toBeEmptyDOMElement();
});

it('uses a ready picture with the keyboard', async () => {
  render(<Cover />);
  const pick = screen.getByRole('button', { name: 'Use Dunes' });
  pick.focus();
  await userEvent.keyboard('{Enter}');
  expect(pick).toHaveAttribute('aria-pressed', 'true');
  expect(await screen.findByRole('img', { name: 'Dunes' })).toBeInTheDocument();
});
