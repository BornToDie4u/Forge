import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import type { ApiErrorBody } from "../types/api.js";
import { AppError } from "../utils/appError.js";

interface PrismaLikeError extends Error {
  code: string;
  meta?: Record<string, unknown>;
}

function isPrismaKnownRequestError(err: unknown): err is PrismaLikeError {
  return (
    err instanceof Error &&
    err.name === "PrismaClientKnownRequestError" &&
    "code" in err &&
    typeof (err as { code: unknown }).code === "string"
  );
}

function mapPrismaError(err: PrismaLikeError): AppError {
  switch (err.code) {
    case "P2002":
      return new AppError("Resource already exists", {
        statusCode: 409,
        code: "UNIQUE_CONSTRAINT_VIOLATION",
        details: err.meta,
      });
    case "P2025":
      return new AppError("Requested record was not found", {
        statusCode: 404,
        code: "RECORD_NOT_FOUND",
        details: err.meta,
      });
    case "P2003":
      return new AppError("Invalid foreign key reference", {
        statusCode: 400,
        code: "FOREIGN_KEY_VIOLATION",
        details: err.meta,
      });
    default:
      return new AppError("Database operation failed", {
        statusCode: 500,
        code: "DATABASE_ERROR",
        isOperational: false,
      });
  }
}

function normalizeError(err: unknown): AppError {
  if (err instanceof AppError) {
    return err;
  }

  if (err instanceof ZodError) {
    return new AppError("Validation failed", {
      statusCode: 400,
      code: "VALIDATION_ERROR",
      details: err.flatten(),
    });
  }

  if (isPrismaKnownRequestError(err)) {
    return mapPrismaError(err);
  }

  if (err instanceof SyntaxError && "body" in err) {
    return new AppError("Invalid JSON payload", {
      statusCode: 400,
      code: "INVALID_JSON",
    });
  }

  return new AppError("Internal server error", {
    statusCode: 500,
    code: "INTERNAL_ERROR",
    isOperational: false,
  });
}

/**
 * Global Express error-handling middleware. Must be registered after all routes.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): Response<ApiErrorBody> {
  const normalized = normalizeError(err);
  const log = req.log ?? logger;
  const requestId = req.requestId;

  if (!normalized.isOperational || normalized.statusCode >= 500) {
    log.error(
      {
        err,
        code: normalized.code,
        statusCode: normalized.statusCode,
        path: req.originalUrl,
        method: req.method,
      },
      "Unhandled or server error",
    );
  } else {
    log.warn(
      {
        code: normalized.code,
        statusCode: normalized.statusCode,
        message: normalized.message,
        path: req.originalUrl,
        method: req.method,
      },
      "Operational error",
    );
  }

  const isProd = env.NODE_ENV === "production";
  const body: ApiErrorBody = {
    success: false,
    error: {
      code: normalized.code,
      message:
        isProd && !normalized.isOperational
          ? "Internal server error"
          : normalized.message,
      ...(normalized.details !== undefined
        ? { details: normalized.details }
        : {}),
      ...(requestId ? { requestId } : {}),
      ...(!isProd && err instanceof Error && err.stack
        ? { stack: err.stack }
        : {}),
    },
  };

  return res.status(normalized.statusCode).json(body);
}
