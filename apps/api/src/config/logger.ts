import pino from "pino";
import { env } from "./env.js";

const defaultLevel =
  env.LOG_LEVEL ?? (env.NODE_ENV === "production" ? "info" : "debug");

export const logger = pino({
  level: defaultLevel,
  base: {
    env: env.NODE_ENV,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "password",
      "token",
      "refreshToken",
      "accessToken",
    ],
    censor: "[REDACTED]",
  },
  formatters: {
    level(label) {
      return { level: label };
    },
  },
});

export type AppLogger = typeof logger;
