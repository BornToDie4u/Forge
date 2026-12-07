import type { Response } from "express";
import type { ApiSuccessBody, PaginationMeta } from "../types/api.js";

/**
 * Standardized API success response builder.
 */
export class ApiResponse<T = unknown> {
  public readonly statusCode: number;
  public readonly body: ApiSuccessBody<T>;

  constructor(
    statusCode: number,
    data: T,
    message = "Success",
    meta?: PaginationMeta | Record<string, unknown>,
  ) {
    this.statusCode = statusCode;
    this.body = {
      success: true,
      message,
      data,
      ...(meta !== undefined ? { meta } : {}),
    };
  }

  public send(res: Response): Response<ApiSuccessBody<T>> {
    return res.status(this.statusCode).json(this.body);
  }

  public static ok<T>(
    res: Response,
    data: T,
    message = "Success",
    meta?: PaginationMeta | Record<string, unknown>,
  ): Response<ApiSuccessBody<T>> {
    return new ApiResponse(200, data, message, meta).send(res);
  }

  public static created<T>(
    res: Response,
    data: T,
    message = "Created",
  ): Response<ApiSuccessBody<T>> {
    return new ApiResponse(201, data, message).send(res);
  }

  public static noContent(res: Response): Response {
    return res.status(204).send();
  }
}
