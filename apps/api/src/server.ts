import "dotenv/config";
import { createApp } from "./app";

const port = Number(process.env.PORT) || 4000;
const app = createApp();

const server = app.listen(port, () => {
  console.log(`North API running at http://localhost:${port}`);
});

/** Stop accepting requests, then exit cleanly. */
function shutdown(signal: string): void {
  console.log(`[north-api] ${signal} received, shutting down...`);
  server.close(() => process.exit(0));
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// Errors outside the request lifecycle: log and exit instead of running in a bad state.
process.on("unhandledRejection", (error) => {
  console.error("[north-api] Unhandled promise rejection:", error);
  process.exit(1);
});
