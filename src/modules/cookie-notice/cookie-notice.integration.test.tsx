import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { CookieNotice } from './cookie-notice.component';
import { COOKIE_STORAGE_KEY } from './cookie-notice.config';
import { useCookieNoticeStore } from './cookie-notice.store';
import { CookieSettingsButton } from './cookie-settings.component';

const renderNotice = () =>
  render(
    <MemoryRouter>
      <CookieNotice />
      <CookieSettingsButton />
    </MemoryRouter>,
  );

describe('CookieNotice', () => {
  beforeEach(() => {
    act(() => {
      useCookieNoticeStore.setState(useCookieNoticeStore.getInitialState(), true);
    });
    localStorage.clear();
  });

  it.each([
    ['Accept', 'accepted'],
    ['Decline', 'declined'],
  ])('%s saves the choice and closes', async (name, saved) => {
    renderNotice();
    await userEvent.click(screen.getByRole('button', { name }));
    expect(localStorage.getItem(COOKIE_STORAGE_KEY)).toContain(`"choice":"${saved}"`);
    await waitFor(() => expect(screen.queryByRole('region')).not.toBeInTheDocument());
  });

  it('stays closed after a choice, and reopens from the footer with focus', async () => {
    localStorage.setItem(COOKIE_STORAGE_KEY, '{"state":{"choice":"declined"},"version":0}');
    renderNotice();
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cookie settings' }));
    expect(screen.getByRole('region', { name: 'Cookies' })).toHaveFocus();
  });

  it('asks again when the saved value is damaged', () => {
    localStorage.setItem(COOKIE_STORAGE_KEY, '{"state":{"choice":"yes"},"version":0}');
    renderNotice();
    expect(screen.getByRole('region', { name: 'Cookies' })).toBeInTheDocument();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = renderNotice();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
