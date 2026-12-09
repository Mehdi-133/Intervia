import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { findById } from "../repositories/user.repository.js";

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return next(new AppError("authorization is missing ", 401));
    }

    const [schema, token] = authHeader.split(" ");
    if (schema !== "Bearer" || !token) {
      return next(new AppError("invlalid header format ", 401));
    }

    const decoded = jwt.verify(token, env.jwtSecret, {
      algorithms: ["HS256"],
    });

    const user = await findById(decoded.sub);

    if (!user) {
      return next(new AppError("user no longer exists", 401));
    }
    req.user = {
      id: user._id.toString(),
      role: user.role,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return next(new AppError("invalid token", 401));
    }
    return next(error);
  }
};
