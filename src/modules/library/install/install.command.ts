import { siteConfig } from '@/shared/config/site.config';
import type { PackageManager } from './install.types';

/** What runs a package without installing it. */
export const runners: Readonly<Record<PackageManager, string>> = {
  npm: 'npx',
  pnpm: 'pnpm dlx',
  yarn: 'yarn dlx',
  bun: 'bunx --bun',
};

/** Our own package brings the component. */
export const installCommand = (slug: string) => `npx ${siteConfig.packageName} add ${slug}`;

/** Writes an npm command the way another package manager wants it. */
export function withManager(command: string, manager: PackageManager): string {
  if (manager === 'npm') return command;
  return command
    .replace(/^npx/, runners[manager])
    .replace(/^npm create (\S+ \S+) --/, `${manager} create $1`)
    .replace(/^npm install (?=\S)/, `${manager} add `)
    .replace(/^npm /, `${manager} `);
}

/** In single quotes, so a shell takes the whole prompt as one word. */
export const quoted = (text: string) => `'${text.replaceAll("'", String.raw`'\''`)}'`;

/** Opens Cursor with the prompt already written. People still press send themselves. */
export const cursorLink = (prompt: string) =>
  `cursor://anysphere.cursor-deeplink/prompt?text=${encodeURIComponent(prompt)}`;
