import { Router } from "express";
import { validateUser } from "./users.controller";

export const usersRouter = Router();

usersRouter.post("/validate", validateUser);
