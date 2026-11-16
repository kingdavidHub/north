import { Router } from "express";

import { requireClerkAuth } from "../../integrations/clerk";
import { createUserHandler, validateUser } from "./users.controller";

export const usersRouter = Router();

usersRouter.post("/validate", validateUser);
usersRouter.post("/", requireClerkAuth, createUserHandler);
