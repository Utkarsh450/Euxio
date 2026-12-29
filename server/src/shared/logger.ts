import { createLogger, format, transports, type Logger } from 'winston';

export type { Logger } from 'winston';

interface LoggerOptions {
  level: string;
  /** One JSON object per line, for tools that collect logs. */
  json: boolean;
}

const readable = format.printf(({ timestamp, level, message, stack, ...rest }) => {
  const details = Object.keys(rest).length > 0 ? ` ${JSON.stringify(rest)}` : '';
  return `${String(timestamp)} ${level} ${String(message)}${details}${typeof stack === 'string' ? `\n${stack}` : ''}`;
});

export function makeLogger({ level, json }: LoggerOptions): Logger {
  return createLogger({
    level,
    format: format.combine(
      format.timestamp(),
      format.errors({ stack: true }),
      json ? format.json() : format.combine(format.colorize(), readable),
    ),
    // oxlint-disable-next-line typescript/no-unsafe-class-instance-assignment -- winston's own types
    transports: [new transports.Console()],
  });
}

/** The parts of an error worth keeping in a log. */
export const errorDetails = (error: unknown) =>
  error instanceof Error
    ? { error: error.message, stack: error.stack }
    : { error: 'Something that is not an error was thrown' };
