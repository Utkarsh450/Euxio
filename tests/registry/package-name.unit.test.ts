import { expect, it } from 'vitest';
import cli from '../../packages/cli/package.json' with { type: 'json' };
import { siteConfig } from '../../src/shared/config/site.config';

it('is the same in the package and in the commands on the website', () => {
  expect(siteConfig.packageName).toBe(cli.name);
  expect(Object.keys(cli.bin)).toEqual([cli.name]);
});
