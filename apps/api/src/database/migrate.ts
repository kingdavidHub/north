import "dotenv/config";
import "reflect-metadata";
import { logger } from "../logger";
import { AppDataSource } from "./data-source";

async function main(): Promise<void> {
  await AppDataSource.initialize();

  try {
    if (process.argv[2] === "revert") {
      await AppDataSource.undoLastMigration();
      logger.info("Reverted the last migration.");
    } else {
      const applied = await AppDataSource.runMigrations();
      logger.info(`Applied ${applied.length} migration(s).`);
    }
  } finally {
    await AppDataSource.destroy();
  }
}

main().catch((error: unknown) => {
  logger.error({ err: error }, "Migration failed");
  process.exit(1);
});
