import { findSectorStatistics } from "../repositories/statistics.repository.js";
import { AppError } from "../utils/AppError.js";
import { sectorStatisticsPeriodSchema } from "../validations/statistics.validation.js";

export async function listSectorStatistics(req, res, next) {
  try {
    const period = sectorStatisticsPeriodSchema.safeParse(req.query);
    if (!period.success) {
      return next(new AppError("Provide a valid period using YYYY-MM-DD dates", 400));
    }

    const sectors = await findSectorStatistics(req.user.id, period.data);
    return res.json({ sectors });
  } catch (error) {
    return next(error);
  }
}
