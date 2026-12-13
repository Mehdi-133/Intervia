import { findParticipantInterventions } from "../repositories/intervention.repository.js";
import { addInterventionNote, claimIntervention, createIntervention, getInterventionDetails, searchNearbyInterventions, transitionMission } from "../services/intervention.service.js";
import { AppError } from "../utils/AppError.js";
import createInterventionSchema, {
  claimInterventionSchema,
  interventionFiltersSchema,
  interventionIdSchema,
  interventionNoteSchema,
  nearbyInterventionsSchema,
  missionStatusSchema,
} from "../validations/intervention.validation.js";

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

export async function listInterventions(req, res, next) {
  try {
    const result = interventionFiltersSchema.safeParse(req.query);
    if (!result.success) {
      return next(new AppError("Invalid intervention filters", 400));
    }

    const interventions = await findParticipantInterventions(req.user, result.data);
    return res.json({ interventions });
  } catch (error) {
    return next(error);
  }
}

export async function getInterventionController(req, res, next) {
  try {
    const result = interventionIdSchema.safeParse(req.params.id);
    if (!result.success) {
      return next(new AppError("Invalid intervention ID", 400));
    }

    const intervention = await getInterventionDetails(result.data, req.user);
    return res.json({ intervention });
  } catch (error) {
    return next(error);
  }
}

export async function listNearbyInterventions(req, res, next) {
  try {
    const result = nearbyInterventionsSchema.safeParse(req.query);
    if (!result.success) {
      return next(new AppError("Radius must be between 0.1 and 50 km", 400));
    }

    const interventions = await searchNearbyInterventions(req.user.id, result.data.radiusKm);
    return res.json({ interventions });
  } catch (error) {
    return next(error);
  }
}

export async function claimInterventionController(req, res, next) {
  try {
    const id = interventionIdSchema.safeParse(req.params.id);
    const body = claimInterventionSchema.safeParse(req.body);
    if (!id.success || !body.success) {
      return next(new AppError("Provide a valid report ID and a radius between 0.1 and 50 km", 400));
    }

    const intervention = await claimIntervention(id.data, req.user.id, body.data.radiusKm);
    return res.json({ intervention });
  } catch (error) {
    return next(error);
  }
}

export async function updateMissionStatusController(req, res, next) {
  try {
    const id = interventionIdSchema.safeParse(req.params.id);
    const body = missionStatusSchema.safeParse(req.body);
    if (!id.success || !body.success) {
      return next(new AppError("Invalid mission ID or status", 400));
    }

    const intervention = await transitionMission(id.data, req.user.id, body.data.status);
    return res.json({ intervention });
  } catch (error) {
    return next(error);
  }
}

export async function addInterventionNoteController(req, res, next) {
  try {
    const id = interventionIdSchema.safeParse(req.params.id);
    const body = interventionNoteSchema.safeParse(req.body);
    if (!id.success || !body.success) {
      return next(new AppError("Provide a valid intervention ID and a note of 1 to 1,000 characters", 400));
    }

    const note = await addInterventionNote(id.data, req.user, body.data.text);
    return res.status(201).json({ note });
  } catch (error) {
    return next(error);
  }
}
