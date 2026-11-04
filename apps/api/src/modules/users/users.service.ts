import { UserSchema, type User } from "@north/shared";

/**
 * Validates an untrusted user payload.
 *
 * Throws a ZodError on failure; the error middleware turns that into a 422
 * response, so callers do not need their own try/catch.
 */
export function validateUserPayload(input: unknown): User {
  return UserSchema.parse(input);
}
