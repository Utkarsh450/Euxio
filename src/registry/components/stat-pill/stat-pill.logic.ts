/** Whether a new value deserves a hop. Smaller ones only roll. */
export const isMilestone = (value: number, every = 10) => value !== 0 && value % every === 0;
