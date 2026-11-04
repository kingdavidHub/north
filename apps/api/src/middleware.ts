import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "./errors";
import { logger } from "./logger";

const isProduction = process.env.NODE_ENV === "production";

/** Every request that matches no route ends up here. */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new AppError(404, `Route ${req.method} ${req.originalUrl} was not found.`));
};

/** Zod error detection that still works when several zod copies are loaded. */
function isZodError(error: unknown): error is Error & { issues: unknown[] } {
  return (
    error instanceof Error &&
    error.name === "ZodError" &&
    Array.isArray((error as { issues?: unknown }).issues)
  );
}

/**
 * Last middleware in the stack. Every error thrown by a route, controller or
 * service is turned into a JSON response here.
 */
export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    res.status(error.status).json({
      error: { code: error.code, message: error.message },
    });
    return;
  }

  if (isZodError(error)) {
    res.status(422).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "The request data is invalid.",
        details: error.issues,
      },
    });
    return;
  }

  // express.json() throws a SyntaxError when the body is not valid JSON.
  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({
      error: { code: "INVALID_JSON", message: "The request body is not valid JSON." },
    });
    return;
  }

  logger.error({ err: error, method: req.method, url: req.originalUrl }, "Request failed");

  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message:
        isProduction || !(error instanceof Error)
          ? "Something went wrong. Please try again."
          : error.message,
    },
  });
};
