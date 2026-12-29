import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemePicker } from './theme-picker.component';
import { THEME_STORAGE_KEY } from './theme-picker.config';
import { useThemeStore } from './theme-picker.store';

const root = document.documentElement;
const button = () => screen.getByRole('button', { name: 'Dark theme' });

describe('ThemePicker', () => {
  beforeEach(() => {
    act(() => {
      useThemeStore.setState(useThemeStore.getInitialState(), true);
    });
    localStorage.clear();
    root.dataset.theme = 'dark';
  });

  it('starts dark, switches to light and back, and saves each choice', async () => {
    render(<ThemePicker />);
    expect(button()).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(button());
    expect(root.dataset.theme).toBe('light');
    expect(button()).toHaveAttribute('aria-pressed', 'false');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toContain('"mode":"light"');

    await userEvent.click(button());
    expect(root.dataset.theme).toBe('dark');
    expect(button()).toHaveAttribute('aria-pressed', 'true');
  });

  it('restores a saved theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, '{"state":{"mode":"light"},"version":0}');
    render(<ThemePicker />);
    expect(button()).toHaveAttribute('aria-pressed', 'false');
    expect(root.dataset.theme).toBe('light');
  });

  it.each(['purple', 'system'])('starts dark when "%s" was saved', (mode) => {
    localStorage.setItem(THEME_STORAGE_KEY, `{"state":{"mode":"${mode}"},"version":0}`);
    render(<ThemePicker />);
    expect(button()).toHaveAttribute('aria-pressed', 'true');
    expect(root.dataset.theme).toBe('dark');
  });

  it('turns transitions off for the switch only, so everything changes together', async () => {
    render(<ThemePicker />);
    fireEvent.click(button());
    expect(root).toHaveAttribute('data-theme-switching');
    await waitFor(() => expect(root).not.toHaveAttribute('data-theme-switching'));
  });

  it('follows a change made in another tab', () => {
    render(<ThemePicker />);
    localStorage.setItem(THEME_STORAGE_KEY, '{"state":{"mode":"light"},"version":0}');
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY }));
    });
    expect(root.dataset.theme).toBe('light');
    expect(button()).toHaveAttribute('aria-pressed', 'false');
  });

  it('colors the browser bar like the page', async () => {
    const bar = document.createElement('meta');
    bar.name = 'theme-color';
    document.head.append(bar);
    render(<ThemePicker />);
    await userEvent.click(button());
    expect(bar.content).toBe('#ffffff');
    await userEvent.click(button());
    expect(bar.content).toBe('#0a0a0a');
    bar.remove();
  });

  it('works from the keyboard', async () => {
    render(<ThemePicker />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(root.dataset.theme).toBe('light');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<ThemePicker />);
    const { violations } = await axe.run(container);
    expect(violations).toEqual([]);
  });
});
