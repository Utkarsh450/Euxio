import type { ComponentType } from 'react';

/** Each demo is a file of its own. The browser keeps it, so it is downloaded only once. */
export type DemoLoaders = Readonly<Record<string, () => Promise<{ default: ComponentType }>>>;
