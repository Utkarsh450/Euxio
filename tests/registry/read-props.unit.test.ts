import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readProps } from '../../scripts/build/registry/read-props';

const types = `
export interface ChipProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** What it says. */
  label: string;
  /** Runs when it closes.
   * Throw to keep it. */
  onClose?: (
    id: string,
    options: { signal: AbortSignal },
  ) => void | Promise<void>;
  size?: 'small' | 'large';
}
export interface OtherProps {
  never: string;
}
`;
const component = `
export function Chip({
  label,
  size = 'small',
  'aria-label': name = 'Chip',
  ...props
}: ChipProps) {
  const other = 3;
}
`;

describe('readProps', () => {
  it('reads names, types, defaults and notes', () => {
    expect(readProps(types, component)).toEqual([
      { name: 'label', type: 'string', required: true, default: null, text: 'What it says.' },
      {
        name: 'onClose',
        type: '(id: string, options: { signal: AbortSignal }) => void | Promise<void>',
        required: false,
        default: null,
        text: 'Runs when it closes. Throw to keep it.',
      },
      {
        name: 'size',
        type: "'small' | 'large'",
        required: false,
        default: "'small'",
        text: '',
      },
    ]);
  });

  it('refuses a file without props', () => {
    expect(() => readProps('export type A = string;', '')).toThrow('No props found');
  });
});

it('every install file says which props the component has', () => {
  const folder = new URL('../../public/r/', import.meta.url);
  for (const file of readdirSync(folder)) {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- our own script writes these files
    const { meta } = JSON.parse(readFileSync(new URL(file, folder), 'utf8')) as {
      meta: { props: { name: string }[] };
    };
    expect({ file, count: meta.props.length }).not.toEqual({ file, count: 0 });
  }
});
