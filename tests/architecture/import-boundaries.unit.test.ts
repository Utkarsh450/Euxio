import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { findBoundaryErrors } from './import-boundaries';

describe('findBoundaryErrors', () => {
  it.each([
    ['src/registry/core/a.ts', "import { x } from '@/shared/config/site.config';"],
    ['src/registry/core/a.ts', "import { x } from '../../modules/home';"],
    ['src/registry/core/a.ts', "const x = import('@/app/root');"],
    ['src/shared/ui/a.ts', "export { x } from '@/modules/home';"],
    ['src/modules/home/a.ts', "import '@/app/root';"],
  ])('catches a wrong import in %s: %s', (file, source) => {
    expect(findBoundaryErrors(file, source)).toHaveLength(1);
  });

  it('allows the intended direction', () => {
    expect(
      findBoundaryErrors('src/app/root.tsx', "import { Home } from '@/modules/home';"),
    ).toEqual([]);
  });
});

describe('project imports', () => {
  const files = globSync('src/**/*.{ts,tsx}').map((file) => file.replaceAll('\\', '/'));

  it('finds source files to check', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it('respects the layers in every file', () => {
    const errors = files.flatMap((file) =>
      findBoundaryErrors(file, readFileSync(file, 'utf8')).map((target) => `${file} -> ${target}`),
    );
    expect(errors).toEqual([]);
  });
});
