import { describe, expect, it } from 'vitest';
import { palettes } from './install.content';
import { siteConfig } from '@/shared/config/site.config';
import { cursorLink, installCommand, quoted, withManager } from './install.command';
import { installOptions, taskFor } from './install.options';
import { paletteBackground } from './install.styles';
import { tabForKey } from './install.tabs';

describe('tabForKey', () => {
  it.each([
    ['ArrowRight', 3, 0],
    ['ArrowLeft', 0, 3],
    ['Home', 2, 0],
    ['End', 1, 3],
    ['a', 1, null],
  ])('%s from %i goes to %s', (key, from, to) => {
    expect(tabForKey(key, from, 4)).toBe(to);
  });
});

it('has unique methods', () => {
  const options = installOptions('npx', taskFor('Toast'));
  expect(new Set(options.map(({ value }) => value)).size).toBe(options.length);
});

it('has a background for every palette', () => {
  expect(palettes.map(({ value }) => value).toSorted()).toEqual(
    Object.keys(paletteBackground).toSorted(),
  );
});

it('runs the same command with every package manager', () => {
  const command = 'npx our-npx add dock';
  expect(withManager(command, 'npm')).toBe(command);
  expect(withManager(command, 'pnpm')).toBe('pnpm dlx our-npx add dock');
  expect(withManager(command, 'bun')).toBe('bunx --bun our-npx add dock');
});

it('keeps a prompt in one piece', () => {
  expect(quoted("it's $HOME")).toBe(String.raw`'it'\''s $HOME'`);
  const link = new URL(cursorLink('Run "a b" & use it'));
  expect(link.searchParams.get('text')).toBe('Run "a b" & use it');
});

it('names our own package in the command', () => {
  expect(installCommand('dock')).toBe(`npx ${siteConfig.packageName} add dock`);
});
