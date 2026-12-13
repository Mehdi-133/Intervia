import Site from "../models/site.model.js";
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

export function hasActiveMission(technicianId) {
  return Intervention.exists({
    technician: technicianId,
    status: { $in: ["assigned", "in_progress"] },
  });
}

export function findNearbyInterventions(location, radiusKm) {
  return Intervention.aggregate([
    {
      $geoNear: {
        key: "location",
        near: location,
        distanceField: "distanceKm",
        maxDistance: radiusKm * 1000,
        distanceMultiplier: 0.001,
        spherical: true,
        query: { status: "reported", technician: null },
      },
    },
    { $limit: 5 },
    {
      $lookup: {
        from: Site.collection.name,
        localField: "site",
        foreignField: "_id",
        as: "site",
      },
    },
    {
      $project: {
        _id: 1,
        title: 1,
        siteName: { $ifNull: [{ $arrayElemAt: ["$site.name", 0] }, null] },
        sector: 1,
        distanceKm: 1,
        coordinates: "$location.coordinates",
      },
    },
  ]);
}
