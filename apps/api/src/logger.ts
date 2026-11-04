import pino from "pino";

const isProduction = process.env.NODE_ENV === "production";

/**
 * Shared Pino logger.
 *
 * Development output is pretty-printed and coloured by pino-pretty;
 * production writes newline-delimited JSON.
 */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  serializers: { err: pino.stdSerializers.err },
  ...(isProduction
    ? {}
    : {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "HH:MM:ss",
            ignore: "pid,hostname",
          },
        },
      }),
});
