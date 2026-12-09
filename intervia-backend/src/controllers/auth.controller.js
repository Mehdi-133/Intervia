import loginSchema from "../validations/auth.validation.js";
import { login } from "../services/auth.service.js";
import { AppError } from "../utils/AppError.js";

export async function loginController(req, res, next) {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return next(new AppError("Invalid login data", 400));
    }

    const data = await login(result.data);

    return res.status(200).json(data);
  } catch (error) {
    return next(error);
  }
}

export function meController(req, res) {
  return res.status(200).json({
    user: req.user,
  });
}
