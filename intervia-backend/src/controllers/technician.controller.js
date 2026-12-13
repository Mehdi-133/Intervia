import { findTechnicianPosition, findTechnicianSearchState, updateTechnicianAvailability, updateTechnicianPosition } from "../repositories/user.repository.js";
import { AppError } from "../utils/AppError.js";
import { updateAvailabilitySchema, updatePositionSchema } from "../validations/technician.validation.js";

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

export async function updateAvailability(req, res, next) {
  try {
    const result = updateAvailabilitySchema.safeParse(req.body);
    if (!result.success) {
      return next(new AppError("Availability must be a boolean", 400));
    }

    const technician = await updateTechnicianAvailability(req.user.id, result.data.availability);
    if (!technician) return next(new AppError("Technician not found", 404));

    return res.json(technician);
  } catch (error) {
    return next(error);
  }
}

export async function getAvailability(req, res, next) {
  try {
    const technician = await findTechnicianSearchState(req.user.id);
    if (!technician) return next(new AppError("Technician not found", 404));

    return res.json({ availability: technician.availability ?? false });
  } catch (error) {
    return next(error);
  }
}
