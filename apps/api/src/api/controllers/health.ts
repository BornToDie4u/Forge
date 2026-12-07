import type { Request, Response } from "express";
import { ApiResponse } from "../../utils/apiResponse.js";

export function getHealth(req: Request, res: Response): Response {
  req.log.debug("Health check requested");

  return ApiResponse.ok(
    res,
    {
      status: "ok",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
    "Service is healthy",
  );
}
