import { readMetas } from '../../scripts/registry/read-metas';

/** Every component. The website makes its own list with Vite, which browser tests do not have. */
export const components = await readMetas();
