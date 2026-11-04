import "dotenv/config";
import "reflect-metadata";
import { createApp } from "./app";
import { AppDataSource } from "./database";

const port = Number(process.env.PORT) || 4000;

async function main(): Promise<void> {
  await AppDataSource.initialize();
  console.log("[north-api] Database connected.");

  const app = createApp();
  const server = app.listen(port, () => {
    console.log(`North API running at http://localhost:${port}`);
  });

  function shutdown(signal: string): void {
    console.log(`[north-api] ${signal} received, shutting down...`);
    server.close(() => {
      void AppDataSource.destroy()
        .catch((error: unknown) => {
          console.error("[north-api] Failed to close the database:", error);
        })
        .finally(() => process.exit(0));
    });
  }

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((error: unknown) => {
  console.error("[north-api] Failed to start:", error);
  process.exit(1);
});

// Errors outside the request lifecycle: log and exit instead of running in a bad state.
process.on("unhandledRejection", (error) => {
  console.error("[north-api] Unhandled promise rejection:", error);
  process.exit(1);
});
