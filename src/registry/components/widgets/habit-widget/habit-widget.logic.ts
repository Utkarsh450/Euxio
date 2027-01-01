/** One press adds a step. When the goal is reached, the next press starts again. */
export const nextOf = (done: number, goal: number, step: number) =>
  done >= goal ? 0 : Math.min(goal, done + step);

export const leftText = (done: number, goal: number, unit: string) =>
  done >= goal ? 'Done for today' : `${goal - done} ${unit} left`;
