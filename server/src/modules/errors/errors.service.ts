import type { Queryable } from '../../database/database.ts';
import { AppError } from '../../shared/app-error.ts';
import { writeCursor, type Cursor } from '../../shared/cursor.ts';
import { errorDetails, type Logger } from '../../shared/logger.ts';
import { cleanMessage, cleanStack, fingerprintOf } from './errors.clean.ts';
import type { Notify } from './errors.notify.ts';
import { addError, listErrors, removeError, removeOldErrors } from './errors.repository.ts';
import { PAGE_SIZE, type ErrorsPage } from './errors.schema.ts';

export interface Happened {
  source: 'website' | 'server';
  message: string;
  stack?: string | null | undefined;
  path: string;
  device?: string | null;
}

interface ReportsParts {
  database: Queryable;
  notify: Notify;
  logger: Logger;
  /** Where the admin finds the list. */
  website: string;
}

export function makeErrorReports({ database, notify, logger, website }: ReportsParts) {
  /** Keeps it and tells us when it is new. True unless it was seen before. */
  async function save(happened: Happened, message: string) {
    const { source, path, device = null } = happened;
    const stack = cleanStack(happened.stack);
    const isNew = await addError(database, {
      fingerprint: fingerprintOf(source, message, stack),
      source,
      message,
      stack,
      path: path.slice(0, 200),
      device: device?.slice(0, 80) ?? null,
    });
    if (isNew) await removeOldErrors(database);
    return isNew;
  }

  return {
    /** Never throws: a problem while noting a problem must not make things worse. */
    async note(happened: Happened): Promise<void> {
      const message = cleanMessage(happened.message);
      const isNew = await save(happened, message).catch((error: unknown) => {
        logger.error('A problem could not be saved', errorDetails(error));
        // Then the database itself may be down, which is the most important thing to know.
        return true;
      });
      if (!isNew) return;
      const where = happened.source === 'server' ? 'the server' : 'the website';
      await notify(
        `New problem on ${where}: ${message} (${happened.path.slice(0, 200)})\n${website}/errors`,
      ).catch((error: unknown) =>
        logger.warn('Nobody could be told about a problem', errorDetails(error)),
      );
    },
    async list(after?: Cursor): Promise<ErrorsPage> {
      if (!after) await removeOldErrors(database);
      // One more than fits, to know whether there is another page.
      const rows = await listErrors(database, { after, limit: PAGE_SIZE + 1 });
      const shown = rows.slice(0, PAGE_SIZE);
      const last = shown.at(-1);
      return {
        errors: shown.map(({ time: _time, firstSeenAt, lastSeenAt, ...error }) => ({
          ...error,
          firstSeenAt: firstSeenAt.toISOString(),
          lastSeenAt: lastSeenAt.toISOString(),
        })),
        next: last && rows.length > PAGE_SIZE ? writeCursor(last) : null,
      };
    },
    async remove(id: string): Promise<void> {
      if (!(await removeError(database, id))) {
        throw new AppError(404, 'no_such_error', 'This problem is not in the list');
      }
    },
  };
}

export type ErrorReports = ReturnType<typeof makeErrorReports>;
