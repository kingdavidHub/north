import "dotenv/config";
import "reflect-metadata";
import { AppDataSource } from "./data-source";

async function main(): Promise<void> {
  await AppDataSource.initialize();

  try {
    if (process.argv[2] === "revert") {
      await AppDataSource.undoLastMigration();
      console.log("[north-api] Reverted the last migration.");
    } else {
      const applied = await AppDataSource.runMigrations();
      console.log(`[north-api] Applied ${applied.length} migration(s).`);
    }
  } finally {
    await AppDataSource.destroy();
  }
}

main().catch((error: unknown) => {
  console.error("[north-api] Migration failed:", error);
  process.exit(1);
});
