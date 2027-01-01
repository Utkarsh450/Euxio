import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { findBoundaryErrors, findInsideErrors } from './import-boundaries';

describe('findBoundaryErrors', () => {
  it.each([
    ['src/registry/core/a.ts', "import { x } from '@/shared/config/site.config';"],
    ['src/registry/core/a.ts', "import { x } from '../../modules/home';"],
    ['src/registry/core/a.ts', "const x = import('@/app/root');"],
    ['src/shared/ui/a.ts', "export { x } from '@/modules/marketing/home';"],
    ['src/modules/marketing/home/a.ts', "import '@/app/root';"],
  ])('catches a wrong import in %s: %s', (file, source) => {
    expect(findBoundaryErrors(file, source)).toHaveLength(1);
  });

  it('allows the intended direction', () => {
    expect(
      findBoundaryErrors('src/app/root.tsx', "import { Home } from '@/modules/marketing/home';"),
    ).toEqual([]);
  });
});

describe('findInsideErrors', () => {
  const file = 'src/modules/user/saved/saved.store.ts';

  it('catches a look inside another module, also in the same group', () => {
    expect(findInsideErrors(file, "import '../account/account.store';")).toHaveLength(1);
    expect(findInsideErrors(file, "import '@/modules/user/account/account.store';")).toHaveLength(
      1,
    );
  });

  it('allows its own files and the index of another module', () => {
    expect(
      findInsideErrors(file, "import './saved.api';\nimport '@/modules/user/account';"),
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

  it('uses every module through its index', () => {
    const errors = files
      .filter((file) => !file.includes('.test.'))
      .flatMap((file) =>
        findInsideErrors(file, readFileSync(file, 'utf8')).map((target) => `${file} -> ${target}`),
      );
    expect(errors).toEqual([]);
  });
});
