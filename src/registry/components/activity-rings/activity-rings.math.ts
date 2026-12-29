import type { ActivityDay, ActivityGoal } from './activity-rings.types';

/** 1 is a closed ring. It may go past that. */
export function partOf(goal: ActivityGoal, day: ActivityDay | undefined): number {
  const value = day?.values[goal.id] ?? 0;
  return goal.goal > 0 ? Math.max(0, value / goal.goal) : 0;
}

/** Rings in a box of 100 by 100, from the outside in. */
export function radiusOf(index: number, thickness: number, gap: number): number {
  return Math.max(0, 50 - thickness / 2 - index * (thickness + gap));
}

export const closedCount = (goals: readonly ActivityGoal[], day: ActivityDay | undefined) =>
  goals.filter((goal) => partOf(goal, day) >= 1).length;

/** The number in the middle, with a line below it. */
export function summaryOf(
  goals: readonly ActivityGoal[],
  day: ActivityDay | undefined,
  activeId: string | null,
) {
  const active = goals.find(({ id }) => id === activeId);
  if (active) return { percent: Math.round(partOf(active, day) * 100), text: active.label };
  const total = goals.reduce((sum, goal) => sum + Math.min(1, partOf(goal, day)), 0);
  const closed = closedCount(goals, day);
  return {
    percent: goals.length > 0 ? Math.round((total / goals.length) * 100) : 0,
    text: closed === goals.length ? 'All closed' : `${closed} of ${goals.length} closed`,
  };
}
