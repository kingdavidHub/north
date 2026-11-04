import "dotenv/config";
import "reflect-metadata";
import { logger } from "../logger";
import { AppDataSource } from "./data-source";

async function main(): Promise<void> {
  await AppDataSource.initialize();

  try {
    if (process.argv[2] === "revert") {
      await AppDataSource.undoLastMigration();
      logger.log("Reverted the last migration.");
    } else {
      const applied = await AppDataSource.runMigrations();
      logger.log(`Applied ${applied.length} migration(s).`);
    }
  } finally {
    await AppDataSource.destroy();
  }
}

main().catch((error: unknown) => {
  logger.error("Migration failed:", error);
  process.exit(1);
});
