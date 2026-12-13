import mongoose from "mongoose";
import {
  findInterventionForParticipant,
  findNearbyInterventions,
  hasActiveMission,
  insertIntervention,
} from "../repositories/intervention.repository.js";
import { activeSectorExists } from "../repositories/sector.repository.js";
import { findOwnedSite, lockSiteForFirstReport } from "../repositories/site.repository.js";
import { findTechnicianSearchState } from "../repositories/user.repository.js";
import { AppError } from "../utils/AppError.js";

export function createIntervention(clientId, { title, description, site: siteId }) {
  return mongoose.connection.transaction(async (session) => {
    const date = new Date();
    // A first report writes the same site document as geography edits.
    // MongoDB retries the transaction on a competing write.
    const site = await lockSiteForFirstReport(siteId, clientId, date, session)
      ?? await findOwnedSite(siteId, clientId, session);
    if (!site) throw new AppError("Site not found", 404);

    if (!(await activeSectorExists(site.sector, session))) {
      throw new AppError("Select a site in an active sector", 400);
    }

    return insertIntervention({
      title,
      description,
      site: site._id,
      client: clientId,
      sector: site.sector,
      location: site.location,
      status: "reported",
      history: [{ status: "reported", author: clientId, date }],
    }, session);
  });
}

export async function getInterventionDetails(id, user) {
  const intervention = await findInterventionForParticipant(id, user);
  if (!intervention) throw new AppError("Intervention not found", 404);

  return intervention;
}

export async function searchNearbyInterventions(technicianId, radiusKm) {
  const technician = await findTechnicianSearchState(technicianId);
  if (!technician?.availability) throw new AppError("Set your availability before searching", 409);
  if (!technician.location) throw new AppError("Save your position before searching", 409);
  if (await hasActiveMission(technicianId)) throw new AppError("Finish your active mission before searching", 409);

  return findNearbyInterventions(technician.location, radiusKm);
}
