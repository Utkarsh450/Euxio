import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { IsoDay } from '@/registry/core/dates';

export interface CalendarEvent {
  id: string;
  /** A day like "2026-12-31". */
  date: IsoDay;
  title: string;
  text?: string;
  icon?: ReactNode;
  /** Dark enough for a white icon. */
  color: string;
}

export interface EventCalendarProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  events: readonly CalendarEvent[];
  /** Any day in the month that is shown first. */
  defaultMonth: IsoDay;
  today?: IsoDay;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: number;
  /** Language of the names, for example "hi-IN". */
  locale?: string;
}
