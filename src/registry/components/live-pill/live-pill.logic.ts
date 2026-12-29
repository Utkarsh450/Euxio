export const percentOf = (progress: number) => Math.round(Math.min(1, Math.max(0, progress)) * 100);
