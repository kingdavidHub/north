import type { RequestHandler } from "express";

import { AppError } from "../../errors";
import { getClerkEmail } from "../../integrations/clerk";
import {
  createUser,
  CreateUserSchema,
  validateUserPayload,
} from "./users.service";

/**
 * `POST /users/validate` — checks a user payload against the shared schema.
 *
 * Validation lives in the service; a ZodError is handled by the error
 * middleware and returned as a 422 response.
 */
export const validateUser: RequestHandler = (req, res) => {
  const user = validateUserPayload(req.body);

  res.json({
    message: "User data is valid",
    user,
  });
};

/**
 * `POST /users` — creates the local profile for the authenticated Clerk user.
 *
 * Requires `Authorization: Bearer <clerk-session-token>`. The `clerkId` is
 * read from the verified token and the email from Clerk's Backend API, never
 * from the request body.
 */
export const createUserHandler: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Authentication is required.");
  }

  const input = CreateUserSchema.parse(req.body);
  const email = await getClerkEmail(req.auth.clerkId);
  const user = await createUser(req.auth.clerkId, email, input);

  res.status(201).json({ user });
};
