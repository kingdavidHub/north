import { format } from "node:util";

export type LogLevel = "LOG" | "RUN" | "WARN" | "ERROR";

/** ANSI colour code for each label. */
const COLORS: Record<LogLevel, number> = {
  LOG: 33, // yellow
  RUN: 32, // green
  WARN: 93, // bright yellow
  ERROR: 31, // red
};

function supportsColor(stream: NodeJS.WriteStream): boolean {
  if (process.env.FORCE_COLOR === "1") return true;
  if (process.env.NO_COLOR !== undefined) return false;
  return stream.isTTY === true;
}

function write(level: LogLevel, args: unknown[]): void {
  const stream = level === "WARN" || level === "ERROR" ? process.stderr : process.stdout;

  const label = supportsColor(stream)
    ? `\x1b[1;${COLORS[level]}m${level}:\x1b[0m`
    : `${level}:`;

  stream.write(`${label} ${format(...args)}\n`);
}

/**
 * Console output with a coloured level prefix:
 *
 * ```text
 * LOG:   yellow
 * RUN:   green
 * WARN:  bright yellow
 * ERROR: red
 * ```
 *
 * Colour is disabled automatically when the output is piped or `NO_COLOR` is
 * set, so logs stay readable in files and CI.
 */
export const logger = {
  log: (...args: unknown[]): void => write("LOG", args),
  run: (...args: unknown[]): void => write("RUN", args),
  warn: (...args: unknown[]): void => write("WARN", args),
  error: (...args: unknown[]): void => write("ERROR", args),
};
