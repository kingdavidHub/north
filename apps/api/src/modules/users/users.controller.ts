import type { RequestHandler } from "express";
import { validateUserPayload } from "./users.service";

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
