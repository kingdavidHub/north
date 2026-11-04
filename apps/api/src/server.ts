import "dotenv/config";
import "reflect-metadata";
import { createApp } from "./app";
import { AppDataSource } from "./database";
import { logger } from "./logger";

const port = Number(process.env.PORT) || 4000;

async function main(): Promise<void> {
  await AppDataSource.initialize();
  logger.info("Database connected.");

  const app = createApp();
  const server = app.listen(port, () => {
    logger.info(`North API running at http://localhost:${port}`);
  });

  function shutdown(signal: string): void {
    logger.info(`${signal} received, shutting down...`);
    server.close(() => {
      void AppDataSource.destroy()
        .catch((error: unknown) => {
          logger.error({ err: error }, "Failed to close the database");
        })
        .finally(() => process.exit(0));
    });
  }

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((error: unknown) => {
  logger.error({ err: error }, "Failed to start");
  process.exit(1);
});

// Errors outside the request lifecycle: log and exit instead of running in a bad state.
process.on("unhandledRejection", (error) => {
  logger.error({ err: error }, "Unhandled promise rejection");
  process.exit(1);
});
