import "dotenv/config";
import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "./entities/user.entity";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set");
}

/**
 * The API's single database connection.
 *
 * `synchronize` is off on purpose: schema changes go through migrations so
 * they are reviewed and reproducible. Run `yarn db:migrate` after pulling.
 */
export const AppDataSource = new DataSource({
  type: "postgres",
  url: databaseUrl,
  uuidExtension: "pgcrypto",
  entities: [User],
  migrations: [__dirname + "/migrations/*{.ts,.js}"],
  synchronize: false,
  logging: false,
});
