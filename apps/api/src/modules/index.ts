import { Router } from "express";
import { healthRouter } from "./health/index";
import { usersRouter } from "./users/index";

/** Every feature router is mounted here. */
export const apiRouter = Router();

apiRouter.use(healthRouter);
apiRouter.use("/users", usersRouter);
