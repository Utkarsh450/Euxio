export const statusOf = (on: boolean, detail: string | undefined) =>
  on ? ['On', detail].filter(Boolean).join(', ') : 'Off';
