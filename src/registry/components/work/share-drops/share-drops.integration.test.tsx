import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { ShareDrops } from './share-drops.component';
import type { ShareDropsProps } from './share-drops.types';

const options = [
  { id: 'mail', label: 'Email', icon: <span /> },
  { id: 'link', label: 'Copy link', icon: <span />, done: 'Link copied' },
];
const trigger = () => screen.getByRole('button', { name: 'Share Dunes' });
const list = () => screen.getByRole('list', { name: 'Share Dunes', hidden: true });

function setup(onShare: ShareDropsProps['onShare'] = () => {}) {
  return render(
    <ShareDrops
      name="Dunes"
      picture={<img src="/dunes.webp" alt="" />}
      options={options}
      onShare={onShare}
    />,
  );
}

describe('ShareDrops', () => {
  it('opens, and closes with Escape and gives the focus back', async () => {
    setup();
    expect(list()).toHaveAttribute('inert');
    await userEvent.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(list()).not.toHaveAttribute('inert');
    await screen.findByRole('button', { name: 'Email' });
    await userEvent.keyboard('{Escape}');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).toHaveFocus();
  });

  it('shares once and says that it worked', async () => {
    const onShare = vi.fn<ShareDropsProps['onShare']>(() => Promise.resolve());
    setup(onShare);
    fireEvent.click(trigger());
    const link = await screen.findByRole('button', { name: 'Copy link' });
    fireEvent.click(link);
    fireEvent.click(link);
    expect(onShare).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Link copied'));
  });

  it('explains when sharing fails, and cancels when it is closed', async () => {
    let signal: AbortSignal | undefined;
    const onShare = vi
      .fn<ShareDropsProps['onShare']>()
      .mockRejectedValueOnce(new Error('No connection'))
      .mockImplementationOnce((_, options_) => {
        signal = options_.signal;
        return new Promise(() => {});
      });
    setup(onShare);
    fireEvent.click(trigger());
    const mail = await screen.findByRole('button', { name: 'Email' });
    fireEvent.click(mail);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('No connection'));
    fireEvent.click(mail);
    fireEvent.click(trigger());
    expect(signal?.aborted).toBe(true);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    fireEvent.click(trigger());
    await screen.findByRole('button', { name: 'Email' });
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
