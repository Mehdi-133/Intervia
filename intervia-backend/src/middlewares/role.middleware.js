import { AppError } from "../utils/AppError.js";

export function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError("Access forbidden", 403));
    }

    next();
  };
}
