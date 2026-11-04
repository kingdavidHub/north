import cors from "cors";
import express, { type Express } from "express";
import { errorHandler, notFoundHandler } from "./middleware";
import { apiRouter } from "./modules/index";

/** Builds the Express app: middleware, routes, 404, then the error handler. */
export function createApp(): Express {
  const app = express();

  app.disable("x-powered-by");

  app.use(cors());
  app.use(express.json());

  app.use(apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
