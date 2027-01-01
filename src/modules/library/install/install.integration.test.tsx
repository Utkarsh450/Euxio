import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockScreen } from '@/shared/testing/mock-screen';
import { siteConfig } from '@/shared/config/site.config';
import { CopyInstall } from './copy-install.component';
import { Install } from './install.component';

describe('Install', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('switches tabs with the arrow keys and copies the visible text', async () => {
    const user = userEvent.setup();
    render(<Install />, { wrapper: MemoryRouter });
    await user.click(screen.getByRole('tab', { name: 'Terminal' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Claude Code' })).toHaveFocus();
    expect(screen.getByRole('tabpanel', { name: 'Claude Code' })).toHaveTextContent(
      'use SlideToConfirm in my checkout',
    );

    await user.click(screen.getByRole('button', { name: 'Copy prompt' }));
    expect(await screen.findByText('Copied')).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toContain(
      `${siteConfig.packageName} add slide-to-confirm`,
    );
  });

  it('copies the command for your package manager', async () => {
    const user = userEvent.setup();
    render(<Install />, { wrapper: MemoryRouter });
    await user.click(screen.getByRole('radio', { name: 'pnpm' }));
    await user.click(screen.getByRole('button', { name: 'Copy command' }));
    expect(await navigator.clipboard.readText()).toMatch(/^pnpm dlx \S+ add slide-to-confirm$/);
  });

  it('starts an agent with the prompt', async () => {
    const user = userEvent.setup();
    render(<Install />, { wrapper: MemoryRouter });
    await user.click(screen.getByRole('tab', { name: 'Codex' }));
    await user.click(screen.getByRole('button', { name: 'Copy Codex command' }));
    expect(await navigator.clipboard.readText()).toMatch(/^codex 'Run "npx .*'$/);
    await user.click(screen.getByRole('tab', { name: 'Cursor' }));
    expect(screen.getByRole('link', { name: 'Open in Cursor' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^cursor:/),
    );
  });

  it('says so when copying fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('blocked'));
    render(<Install />, { wrapper: MemoryRouter });
    await user.click(screen.getByRole('button', { name: 'Copy command' }));
    expect(await screen.findByText(/couldn’t copy/i)).toBeVisible();
  });

  it('copies the command for one component', async () => {
    const user = userEvent.setup();
    render(<CopyInstall slug="toast" name="Toast stack" />);
    await user.click(screen.getByRole('button', { name: 'Copy install command for Toast stack' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Copied');
    expect(await navigator.clipboard.readText()).toBe(`npx ${siteConfig.packageName} add toast`);
  });

  it('shows the command when copying fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('blocked'));
    render(<CopyInstall slug="toast" name="Toast stack" />);
    await user.click(screen.getByRole('button'));
    expect(await screen.findByText(/ add toast$/)).toBeVisible();
  });

  it('changes the background and shows the code', async () => {
    mockScreen(true);
    render(<Install />, { wrapper: MemoryRouter });
    await userEvent.click(screen.getByRole('radio', { name: 'Lagoon' }));
    expect(screen.getByRole('radio', { name: 'Lagoon' })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Code' }));
    expect(screen.getByText(/<SlideToConfirm/)).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Preview' }));
    // Its code is downloaded first, which takes longer on a busy computer.
    expect(
      await screen.findByRole('slider', { name: 'Slide to pay $80' }, { timeout: 8000 }),
    ).toBeInTheDocument();
  }, 10_000);

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Install />, { wrapper: MemoryRouter });
    // The link targets live in other sections of the page.
    const options = { rules: { 'skip-link': { enabled: false } } };
    expect((await axe.run(container, options)).violations).toEqual([]);
  });
});
