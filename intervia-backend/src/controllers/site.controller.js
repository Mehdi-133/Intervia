import { findSitesByOwner } from "../repositories/site.repository.js";

export async function listSites(req, res, next) {
  try {
    const sites = await findSitesByOwner(req.user.id);
    return res.status(200).json({ sites });
  } catch (error) {
    return next(error);
  }
}
