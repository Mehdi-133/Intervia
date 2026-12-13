import mongoose from "mongoose";
import {
  appendInterventionNote,
  assignOpenIntervention,
  findInterventionForParticipant,
  findNearbyInterventions,
  hasActiveMission,
  hasInterventionParticipant,
  insertIntervention,
  isAssignedMission,
  isOpenInterventionWithinRadius,
  updateMissionStatus,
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

export async function claimIntervention(id, technicianId, radiusKm) {
  const technician = await findTechnicianSearchState(technicianId);
  if (!technician?.availability) throw new AppError("Set your availability before claiming a report", 409);
  if (!technician.location) throw new AppError("Save your position before claiming a report", 409);
  if (await hasActiveMission(technicianId)) throw new AppError("Finish your active mission before claiming a report", 409);

  if (!(await isOpenInterventionWithinRadius(id, technician.location, radiusKm))) {
    throw new AppError("This report is no longer available within your search radius", 409);
  }

  try {
    const intervention = await assignOpenIntervention(id, technicianId, new Date());
    if (!intervention) throw new AppError("This report is no longer available", 409);
    return intervention;
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.technician === 1) {
      throw new AppError("Finish your active mission before claiming a report", 409);
    }
    throw error;
  }
}

const missionTransitions = {
  en_cours: { from: "assigned", to: "in_progress" },
  terminee: { from: "in_progress", to: "completed" },
};

export async function transitionMission(id, technicianId, requestedStatus) {
  const { from, to } = missionTransitions[requestedStatus];
  const mission = await updateMissionStatus(id, technicianId, from, to, new Date());

  if (mission) return mission;
  if (!(await isAssignedMission(id, technicianId))) throw new AppError("Intervention not found", 404);

  throw new AppError("This status change is not allowed", 409);
}

export async function addInterventionNote(id, user, text) {
  const note = { text, author: user.id, date: new Date() };
  const intervention = await appendInterventionNote(id, user, note);

  if (intervention) return intervention.notes[0];
  if (!(await hasInterventionParticipant(id, user))) throw new AppError("Intervention not found", 404);

  throw new AppError("Notes cannot be added to a completed intervention", 409);
}
