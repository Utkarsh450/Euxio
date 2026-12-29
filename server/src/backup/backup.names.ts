const pattern = /^backup-(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})Z\.dump$/;
const DAY = 86_400_000;

/** For example "backup-2027-01-10T03-00-00Z.dump". */
export const backupName = (time: Date) =>
  `backup-${time.toISOString().slice(0, 19).replaceAll(':', '-')}Z.dump`;

/** When a backup was made, or null for any other file. */
export function backupTime(name: string): number | null {
  const [, day, hour, minute, second] = pattern.exec(name) ?? [];
  return day ? Date.parse(`${day}T${hour}:${minute}:${second}Z`) : null;
}

/** Only our own files, and never the newest one. */
export function oldBackups(names: readonly string[], keepDays: number, now: Date): string[] {
  const backups = names
    .map((name) => ({ name, time: backupTime(name) }))
    .filter((one): one is { name: string; time: number } => one.time !== null)
    .toSorted((a, b) => b.time - a.time);
  return backups
    .slice(1)
    .filter(({ time }) => time < now.getTime() - keepDays * DAY)
    .map(({ name }) => name);
}
