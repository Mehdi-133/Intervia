import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { findByEmail } from "../repositories/user.repository.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export async function login({ email, password }) {
  const user = await findByEmail(email);

  if (!user) {
    throw new AppError("invalid email or password", 401);
  }

  const checkPassword = await bcrypt.compare(password, user.password);

  if (!checkPassword) {
    throw new AppError("invalid email or password", 401);
  }

  const token = jwt.sign({}, env.jwtSecret, {
    subject: user._id.toString(),
    expiresIn: env.jwtExpiresIn,
    algorithm: "HS256",
  });

  return {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}
