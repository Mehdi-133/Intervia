import { AppError } from "../utils/AppError.js";

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const statusCode = error instanceof AppError ? error.statusCode : 500;

  const message = statusCode === 500 ? "Internal server error" : error.message;

  res.status(statusCode).json({
    status: "error",
    message,
  });
}
