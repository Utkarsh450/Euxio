import { expect, it } from 'vitest';
import { backupName, backupTime, oldBackups } from './backup.names.ts';
import { runTool, toolEnv } from './backup.tools.ts';

it('reads the database from its address', () => {
  expect(toolEnv('postgresql://ada:p%40ss@db.host:6543/library?sslmode=require')).toEqual({
    PGHOST: 'db.host',
    PGPORT: '6543',
    PGUSER: 'ada',
    PGPASSWORD: 'p@ss',
    PGDATABASE: 'library',
    PGSSLMODE: 'require',
  });
  expect(toolEnv('postgresql://localhost/library')).toEqual({
    PGHOST: 'localhost',
    PGPORT: '5432',
    PGDATABASE: 'library',
  });
});

it('names a backup after its time, and knows its own files', () => {
  const time = new Date('2027-01-10T03:00:05Z');
  expect(backupName(time)).toBe('backup-2027-01-10T03-00-05Z.dump');
  expect(backupTime(backupName(time))).toBe(time.getTime());
  expect(backupTime('photos.dump')).toBeNull();
});

it('deletes only old backups of ours, and never the last one', () => {
  const now = new Date('2027-01-30T00:00:00Z');
  const old = 'backup-2027-01-01T03-00-00Z.dump';
  const older = 'backup-2026-12-01T03-00-00Z.dump';
  const fresh = 'backup-2027-01-29T03-00-00Z.dump';
  expect(oldBackups([old, 'notes.txt', fresh, older], 14, now)).toEqual([old, older]);
  expect(oldBackups([older, old], 14, now)).toEqual([older]);
});

it('explains a missing tool', async () => {
  await expect(runTool('pg_no_such_tool', [])).rejects.toThrow('Are the Postgres tools installed?');
});
