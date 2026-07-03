import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";

/**
 * Reads express-validator results and short-circuits with a 422
 * if any validation errors are present.
 */
export function handleValidationErrors(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(422).json({
      error: "Validation failed.",
      details: errors.array().map((e) => ({
        field: e.type === "field" ? e.path : "unknown",
        message: e.msg,
      })),
    });
    return;
  }
  next();
}

/**
 * Global error handler — catches anything thrown inside route handlers.
 */
export function globalErrorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void {
  console.error("[Error]", err.message, err.stack);

  res.status(500).json({
    error: "An unexpected error occurred. Please try again.",
    ...(process.env.NODE_ENV === "development" && { detail: err.message }),
  });
}
