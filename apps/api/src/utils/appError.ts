export interface AppErrorOptions {
  statusCode?: number;
  code?: string;
  isOperational?: boolean;
  details?: unknown;
}

/**
 * Base operational error class for all expected API and domain errors.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;
  public readonly details?: unknown;

  constructor(message: string, options: AppErrorOptions = {}) {
    super(message);
    this.name = new.target.name;
    this.statusCode = options.statusCode ?? 500;
    this.code = options.code ?? "INTERNAL_ERROR";
    this.isOperational = options.isOperational ?? true;
    this.details = options.details;

    Error.captureStackTrace(this, new.target);
  }
}

export class BadRequestError extends AppError {
  constructor(
    message = "Bad request",
    code = "BAD_REQUEST",
    details?: unknown,
  ) {
    super(message, { statusCode: 400, code, details });
  }
}

export class UnauthorizedError extends AppError {
  constructor(
    message = "Unauthorized",
    code = "UNAUTHORIZED",
    details?: unknown,
  ) {
    super(message, { statusCode: 401, code, details });
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Forbidden", code = "FORBIDDEN", details?: unknown) {
    super(message, { statusCode: 403, code, details });
  }
}

export class NotFoundError extends AppError {
  constructor(
    message = "Resource not found",
    code = "NOT_FOUND",
    details?: unknown,
  ) {
    super(message, { statusCode: 404, code, details });
  }
}

export class ConflictError extends AppError {
  constructor(message = "Conflict", code = "CONFLICT", details?: unknown) {
    super(message, { statusCode: 409, code, details });
  }
}

export class ValidationError extends AppError {
  constructor(
    message = "Validation failed",
    details?: unknown,
    code = "VALIDATION_ERROR",
  ) {
    super(message, { statusCode: 422, code, details });
  }
}

export class InternalServerError extends AppError {
  constructor(
    message = "Internal server error",
    code = "INTERNAL_ERROR",
    details?: unknown,
  ) {
    super(message, {
      statusCode: 500,
      code,
      details,
      isOperational: false,
    });
  }
}
