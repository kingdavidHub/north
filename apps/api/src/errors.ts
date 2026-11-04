/** Machine-readable code for each HTTP status the API uses. */
const ERROR_CODES: Record<number, string> = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  422: "UNPROCESSABLE_ENTITY",
  500: "INTERNAL_SERVER_ERROR",
};

/**
 * An error the API raises on purpose, with the HTTP status to send.
 *
 * Throw it from a service or controller; the error middleware turns it into
 * a JSON response. Any other error becomes a 500.
 *
 * @example
 * throw new AppError(404, `User "${id}" was not found.`);
 */
export class AppError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, message: string) {
    super(message);

    this.name = "AppError";
    this.status = status;
    this.code = ERROR_CODES[status] ?? "ERROR";
  }
}
