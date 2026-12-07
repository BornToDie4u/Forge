import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { logger } from "../config/logger.js";

/**
 * Attaches a request-scoped correlation ID and child logger to every incoming request,
 * then logs the completed request's status and duration.
 */
export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const incomingId = req.header("x-request-id");
  const requestId =
    incomingId && incomingId.trim().length > 0 ? incomingId : randomUUID();

  req.requestId = requestId;
  req.log = logger.child({ requestId });
  res.setHeader("x-request-id", requestId);

  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    const logPayload = {
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
    };

    if (res.statusCode >= 500) {
      req.log.error(logPayload, "Request completed with server error");
    } else if (res.statusCode >= 400) {
      req.log.warn(logPayload, "Request completed with client error");
    } else {
      req.log.info(logPayload, "Request completed");
    }
  });

  next();
}
