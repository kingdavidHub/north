import { UserSchema, type User as SharedUser } from "@north/shared";
import { z } from "zod";

import { AppDataSource, User } from "../../database";
import { AppError } from "../../errors";

/**
 * Validates an untrusted user payload.
 *
 * Throws a ZodError on failure; the error middleware turns that into a 422
 * response, so callers do not need their own try/catch.
 */
export function validateUserPayload(input: unknown): SharedUser {
  return UserSchema.parse(input);
}

/**
 * Body accepted by `POST /users`.
 *
 * `clerkId` always comes from the token; `email` always comes from Clerk's
 * Backend API. Neither can be supplied by the client.
 */
export const CreateUserSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(100),
  lastName: z.string().trim().min(1, "Last name is required").max(100),
  avatar: z.string().trim().max(2048).optional(),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;

/** PostgreSQL unique-constraint violation. */
function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;

  const driverError = (error as { driverError?: { code?: unknown } }).driverError;

  return driverError?.code === "23505";
}

/**
 * Creates the local user record for an authenticated Clerk identity.
 *
 * The Clerk id comes from a verified token and the email from Clerk's Backend
 * API, so neither is taken from the request body. Duplicate Clerk ids return
 * `409 USER_EXISTS`; duplicate emails return `409 EMAIL_IN_USE`.
 */
export async function createUser(
  clerkId: string,
  email: string,
  input: CreateUserInput,
): Promise<User> {
  const repository = AppDataSource.getRepository(User);

  const existing = await repository.findOne({
    where: [{ clerkId }, { email }],
  });

  if (existing) {
    if (existing.clerkId === clerkId) {
      throw new AppError(
        409,
        "A user with this Clerk account already exists.",
        "USER_EXISTS",
      );
    }

    throw new AppError(
      409,
      "A user with this email address already exists.",
      "EMAIL_IN_USE",
    );
  }

  const user = repository.create({
    clerkId,
    firstName: input.firstName,
    lastName: input.lastName,
    email,
    avatar: input.avatar ?? null,
    isActive: true,
  });

  try {
    return await repository.save(user);
  } catch (error) {
    if (isUniqueViolation(error)) {
      // A concurrent request may have inserted the row after the check above.
      // Re-read to report which unique constraint was hit.
      const inserted = await repository.findOne({ where: { clerkId } });

      if (inserted) {
        throw new AppError(
          409,
          "A user with this Clerk account already exists.",
          "USER_EXISTS",
        );
      }

      throw new AppError(
        409,
        "A user with this email address already exists.",
        "EMAIL_IN_USE",
      );
    }

    throw error;
  }
}
