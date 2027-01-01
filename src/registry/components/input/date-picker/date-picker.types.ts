import type { ComponentPropsWithoutRef } from 'react';

import type { IsoDay } from '@/registry/core/dates';

export type { IsoDay };

export interface DatePickerProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'defaultValue'
> {
  value: IsoDay | null;
  onValueChange: (value: IsoDay | null) => void;
  label?: string;
  placeholder?: string;
  min?: IsoDay;
  max?: IsoDay;
  /** Return true for days nobody can choose, for example weekends. */
  isUnavailable?: (day: IsoDay) => boolean;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: number;
  /** Language of the names, for example "hi-IN". */
  locale?: string;
  align?: 'start' | 'center' | 'end';
  disabled?: boolean;
}
