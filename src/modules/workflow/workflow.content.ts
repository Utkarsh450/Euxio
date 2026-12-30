/** What each step of "Yours to change" shows. One value changes at a time. */
export const changes = [
  { color: '#4d7cdc', radius: 14, edits: 'color' },
  { color: '#d6156f', radius: 14, edits: 'color' },
  { color: '#d6156f', radius: 4, edits: 'radius' },
  { color: '#6d4ae8', radius: 4, edits: 'color' },
  { color: '#6d4ae8', radius: 20, edits: 'radius' },
  { color: '#0b7a6b', radius: 20, edits: 'color' },
  { color: '#0b7a6b', radius: 14, edits: 'radius' },
] as const;

export const swatches = ['#4d7cdc', '#6d4ae8', '#d6156f', '#b4540a', '#0b7a6b'] as const;

export const MAX_RADIUS = 20;
