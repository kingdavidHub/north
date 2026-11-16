/** Machine-readable code for each HTTP status the API uses. */
const ERROR_CODES: Record<number, string> = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  422: "UNPROCESSABLE_ENTITY",
  500: "INTERNAL_SERVER_ERROR",
  503: "SERVICE_UNAVAILABLE",
};

/**
 * An error the API raises on purpose, with the HTTP status to send.
 *
 * Throw it from a service or controller; the error middleware turns it into
 * a JSON response. Any other error becomes a 500.
 *
 * Pass a `code` when callers need to tell two errors with the same status
 * apart, for example `USER_EXISTS` and `EMAIL_IN_USE` (both 409).
 *
 * @example
 * throw new AppError(404, `User "${id}" was not found.`);
 * throw new AppError(409, "That email is already registered.", "EMAIL_IN_USE");
 */
export class AppError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, message: string, code?: string) {
    super(message);

    this.name = "AppError";
    this.status = status;
    this.code = code ?? ERROR_CODES[status] ?? "ERROR";
  }
}
