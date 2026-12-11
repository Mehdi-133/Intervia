import Intervention from "../models/intervention.model.js";

export async function hasSiteReports(siteId) {
  return Boolean(await Intervention.exists({ site: siteId }));
}

export async function insertIntervention(report, session) {
  const [intervention] = await Intervention.create([report], { session });
  return intervention;
}
