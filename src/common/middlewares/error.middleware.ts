import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { AppError, NotFoundError } from "../errors/AppError";
import { logger } from "../../config/logger";
import { env } from "../../config/env";

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
};

export const errorHandler = (err: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Validation failed",
      errors: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }

  if (err instanceof SyntaxError && "body" in err) {
  return res.status(400).json({
    success: false,
    code: "INVALID_JSON",
    message: "Request body is not valid JSON",
  });
}

if (err instanceof Error && "type" in err && err.type === "entity.too.large") {
  return res.status(413).json({
    success: false,
    code: "PAYLOAD_TOO_LARGE",
    message: "Request body is too large",
  });
}

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
    });
  }

  // Unknown error: log full details, hide them from client
  logger.error({ err, path: req.originalUrl, method: req.method }, "Unhandled error");
  res.status(500).json({
    success: false,
    code: "INTERNAL_ERROR",
    message: env.NODE_ENV === "production" ? "Something went wrong" : String((err as Error)?.message),
  });
};