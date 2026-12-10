import { findSitesByOwner } from "../repositories/site.repository.js";
import { createSite, getSiteDetails, updateSite } from "../services/site.service.js";
import { AppError } from "../utils/AppError.js";
import createSiteSchema, { updateSiteSchema } from "../validations/site.validation.js";

export async function listSites(req, res, next) {
  try {
    const sites = await findSitesByOwner(req.user.id);
    return res.status(200).json({ sites });
  } catch (error) {
    return next(error);
  }
}

export async function createSiteController(req, res, next) {
  try {
    const result = createSiteSchema.safeParse(req.body);
    if (!result.success) {
      return next(new AppError("Invalid site data", 400));
    }

    const site = await createSite(req.user.id, result.data);
    return res.status(201).json({ site });
  } catch (error) {
    return next(error);
  }
}

export async function updateSiteController(req, res, next) {
  try {
    const { id } = req.params;
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return next(new AppError("Invalid site ID", 400));
    }

    const result = updateSiteSchema.safeParse(req.body);
    if (!result.success) {
      return next(new AppError("Invalid site data", 400));
    }

    const site = await updateSite(id, req.user.id, result.data);
    return res.status(200).json({ site });
  } catch (error) {
    return next(error);
  }
}

export async function getSiteController(req, res, next) {
  try {
    const { id } = req.params;
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return next(new AppError("Invalid site ID", 400));
    }

    const site = await getSiteDetails(id, req.user.id);
    return res.json({ site });
  } catch (error) {
    return next(error);
  }
}
