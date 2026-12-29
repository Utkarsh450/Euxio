import { useState } from 'react';
import { clampDay, monthOf } from '@/registry/core/dates';
import type { IsoDay } from './date-picker.types';

interface View {
  /** The day the keyboard is on. Its month is the one you see. */
  day: IsoDay;
  /** 1 slides to a later month, -1 to an earlier one. */
  direction: number;
  /** False while the month buttons are used, so the focus stays on them. */
  focusDay: boolean;
}

/** Which day and month the calendar shows, kept between the first and the last allowed day. */
export function useCalendarView(start: IsoDay, min?: IsoDay, max?: IsoDay) {
  const [view, setView] = useState<View>(() => ({
    day: clampDay(start, min, max),
    direction: 1,
    focusDay: true,
  }));

  function goTo(wanted: IsoDay, focusDay: boolean) {
    setView((now) => {
      const day = clampDay(wanted, min, max);
      const direction = monthOf(day) === monthOf(now.day) ? now.direction : day > now.day ? 1 : -1;
      return { day, direction, focusDay };
    });
  }
  return { ...view, goTo };
}
