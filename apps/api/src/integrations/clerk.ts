import {
  createClerkClient,
  verifyToken,
  type User,
} from "@clerk/backend";
import type { RequestHandler } from "express";

import { AppError } from "../errors";
import { logger } from "../logger";

export interface ClerkAuthContext {
  /** Clerk user id (`user_...`) taken from the verified token's `sub` claim. */
  clerkId: string;
  /** Clerk session id (`sess_...`), when present. */
  sessionId: string | null;
}

declare global {
  namespace Express {
    interface Request {
      /** Set by `requireClerkAuth` after the bearer token is verified. */
      auth?: ClerkAuthContext;
    }
  }
}

/** Reasons that mean the token itself is bad, rather than Clerk being down. */
const TOKEN_REJECTION_REASONS = new Set([
  "token-expired",
  "token-invalid",
  "token-invalid-algorithm",
  "token-invalid-authorized-parties",
  "token-invalid-issuer",
  "token-invalid-signature",
  "token-not-active-yet",
  "token-iat-in-the-future",
  "token-verification-failed",
]);

/**
 * True when `verifyToken` rejected the token. Anything else (JWKS fetch
 * failures, a wrong secret key, network errors) is an infrastructure problem
 * and should not be reported to the client as an invalid session.
 */
function isTokenRejection(error: unknown): boolean {
  const reason = (error as { reason?: unknown } | null)?.reason;

  return typeof reason === "string" && TOKEN_REJECTION_REASONS.has(reason);
}

/** Reads the token from an `Authorization: Bearer <token>` header. */
function getBearerToken(header: string | undefined): string | null {
  if (!header) return null;

  // `\s+` also accepts tabs and repeated spaces between the scheme and token.
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  const token = match?.[1]?.trim();

  return token ? token : null;
}

let clerkClient: ReturnType<typeof createClerkClient> | null = null;
let clerkClientSecretKey: string | null = null;

/** Lazily creates the Clerk Backend API client, reusing it per secret key. */
function getClerkClient(): ReturnType<typeof createClerkClient> {
  const secretKey = process.env.CLERK_SECRET_KEY;

  if (!secretKey) {
    logger.error("CLERK_SECRET_KEY is not set; cannot load Clerk users.");
    throw new AppError(500, "Authentication is not configured.");
  }

  if (!clerkClient || clerkClientSecretKey !== secretKey) {
    clerkClient = createClerkClient({ secretKey });
    clerkClientSecretKey = secretKey;
  }

  return clerkClient;
}

/**
 * Looks up the email address Clerk has on file for a user.
 *
 * Email addresses are taken from Clerk instead of the request body so a caller
 * cannot register under an address they do not own.
 */
export async function getClerkEmail(clerkId: string): Promise<string> {
  let user: User;

  try {
    user = await getClerkClient().users.getUser(clerkId);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    logger.error({ err: error, clerkId }, "Failed to load the Clerk user");
    throw new AppError(
      503,
      "Could not reach Clerk to verify your account. Please try again.",
    );
  }

  const addresses = user.emailAddresses ?? [];
  const email =
    addresses.find((address) => address.id === user.primaryEmailAddressId) ??
    addresses.find((address) => address.verification?.status === "verified") ??
    addresses[0];

  if (!email?.emailAddress) {
    throw new AppError(
      422,
      "Your Clerk account does not have an email address.",
    );
  }

  return email.emailAddress.trim().toLowerCase();
}

/**
 * Verifies a Clerk session token with the official Clerk SDK and attaches the
 * authenticated Clerk user id to `req.auth`.
 *
 * Clients must send `Authorization: Bearer <clerk-session-token>`.
 */
export const requireClerkAuth: RequestHandler = async (req, _res, next) => {
  const token = getBearerToken(req.header("authorization"));

  if (!token) {
    next(new AppError(401, "A bearer token is required."));
    return;
  }

  const secretKey = process.env.CLERK_SECRET_KEY;

  if (!secretKey) {
    logger.error("CLERK_SECRET_KEY is not set; cannot verify Clerk tokens.");
    next(new AppError(500, "Authentication is not configured."));
    return;
  }

  try {
    const payload = await verifyToken(token, { secretKey });

    if (!payload.sub) {
      next(new AppError(401, "The provided token does not identify a user."));
      return;
    }

    req.auth = {
      clerkId: payload.sub,
      sessionId: typeof payload.sid === "string" ? payload.sid : null,
    };

    next();
  } catch (error) {
    if (!isTokenRejection(error)) {
      logger.error({ err: error }, "Clerk token verification is unavailable");
      next(
        new AppError(
          503,
          "Authentication is temporarily unavailable. Please try again.",
        ),
      );
      return;
    }

    logger.warn({ err: error }, "Clerk token verification failed");
    next(new AppError(401, "The provided Clerk token is invalid or expired."));
  }
};
