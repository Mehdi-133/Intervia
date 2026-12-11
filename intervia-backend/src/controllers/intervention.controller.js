import { createIntervention } from "../services/intervention.service.js";
import { AppError } from "../utils/AppError.js";
import createInterventionSchema from "../validations/intervention.validation.js";

export async function createInterventionController(req, res, next) {
  try {
    const result = createInterventionSchema.safeParse(req.body);
    if (!result.success) {
      return next(new AppError("Invalid breakdown report data", 400));
    }

    const intervention = await createIntervention(req.user.id, result.data);
    return res.status(201).json({ intervention });
  } catch (error) {
    return next(error);
  }
}
