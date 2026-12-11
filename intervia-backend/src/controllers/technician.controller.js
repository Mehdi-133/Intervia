import { findTechnicianPosition, updateTechnicianPosition } from "../repositories/user.repository.js";
import { AppError } from "../utils/AppError.js";
import { updatePositionSchema } from "../validations/technician.validation.js";

export async function updatePosition(req, res, next) {
  try {
    const result = updatePositionSchema.safeParse(req.body);
    if (!result.success) {
      return next(new AppError("Invalid technician position", 400));
    }

    const position = await updateTechnicianPosition(req.user.id, result.data.location);
    if (!position) return next(new AppError("Technician not found", 404));

    return res.json(position);
  } catch (error) {
    return next(error);
  }
}

export async function getPosition(req, res, next) {
  try {
    const position = await findTechnicianPosition(req.user.id);
    if (!position) return next(new AppError("Technician not found", 404));

    return res.json(position);
  } catch (error) {
    return next(error);
  }
}
