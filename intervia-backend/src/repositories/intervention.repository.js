import Intervention from "../models/intervention.model.js";

export async function hasSiteReports(siteId) {
  return Boolean(await Intervention.exists({ site: siteId }));
}

export async function insertIntervention(report, session) {
  const [intervention] = await Intervention.create([report], { session });
  return intervention;
}

export function findClientInterventions(clientId, { status, sector }) {
  const filters = { client: clientId };
  if (status) filters.status = status;
  if (sector) filters.sector = sector;

  return Intervention.find(filters).sort({ createdAt: -1, _id: -1 }).lean();
}

export function findInterventionForParticipant(id, { id: userId, role }) {
  const participant = role === "client" ? { client: userId } : { technician: userId };

  return Intervention.findOne({ _id: id, ...participant })
    .populate("site", "name address")
    .lean();
}
