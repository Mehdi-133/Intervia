import Site from "../models/site.model.js";
import { Types } from "mongoose";
import Intervention, { activeMissionStatuses } from "../models/intervention.model.js";

export async function hasSiteReports(siteId) {
  return Boolean(await Intervention.exists({ site: siteId }));
}

export async function insertIntervention(report, session) {
  const [intervention] = await Intervention.create([report], { session });
  return intervention;
}

function participantFilter({ id, role }) {
  return role === "technician" ? { technician: id } : { client: id };
}

export function findParticipantInterventions(user, { status, sector }) {
  const filters = participantFilter(user);
  if (status) filters.status = status;
  if (sector) filters.sector = sector;

  return Intervention.find(filters).select("-notes").sort({ createdAt: -1, _id: -1 }).lean();
}

async function interventionDetails(query) {
  const intervention = await query
    .populate("site", "name address")
    .populate("notes.author", "name")
    .populate({
      path: "history.author",
      select: "name",
      transform: (user, id) => user ?? id,
    })
    .lean();

  if (!intervention) return null;

  intervention.history = intervention.history.map(({ author, ...event }) => ({
    ...event,
    author: author?._id ?? author,
    authorName: author?.name ?? null,
  }));
  return intervention;
}

export function findInterventionForParticipant(id, user) {
  return interventionDetails(Intervention.findOne({ _id: id, ...participantFilter(user) }));
}

export function hasActiveMission(technicianId) {
  return Intervention.exists({
    technician: technicianId,
    status: { $in: activeMissionStatuses },
  });
}

export function findNearbyInterventions(location, radiusKm) {
  return Intervention.aggregate([
    nearbyStage(location, radiusKm),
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

function nearbyStage(location, radiusKm, query = {}) {
  return {
    $geoNear: {
      key: "location",
      near: location,
      distanceField: "distanceKm",
      maxDistance: radiusKm * 1000,
      distanceMultiplier: 0.001,
      spherical: true,
      query: { ...query, status: "reported", technician: null },
    },
  };
}

export async function isOpenInterventionWithinRadius(id, location, radiusKm) {
  const [match] = await Intervention.aggregate([
    nearbyStage(location, radiusKm, { _id: new Types.ObjectId(id) }),
    { $limit: 1 },
    { $project: { _id: 1 } },
  ]);
  return Boolean(match);
}

export function assignOpenIntervention(id, technician, date) {
  const status = "assigned";
  return interventionDetails(Intervention.findOneAndUpdate(
    { _id: id, status: "reported", technician: null },
    {
      $set: { technician, status },
      $push: { history: { status, author: technician, date } },
    },
    { returnDocument: "after", runValidators: true },
  ));
}

export function updateMissionStatus(id, technician, previousStatus, status, date) {
  const changes = { status };
  if (status === "completed") changes.completedAt = date;

  return interventionDetails(Intervention.findOneAndUpdate(
    { _id: id, technician, status: previousStatus },
    { $set: changes, $push: { history: { status, author: technician, date } } },
    { returnDocument: "after", runValidators: true },
  ));
}

export function isAssignedMission(id, technician) {
  return Intervention.exists({ _id: id, technician });
}

export function appendInterventionNote(id, user, note) {
  return Intervention.findOneAndUpdate(
    { _id: id, ...participantFilter(user), status: { $ne: "completed" } },
    { $push: { notes: note } },
    { returnDocument: "after", runValidators: true },
  ).select({ notes: { $slice: -1 } }).lean();
}

export function hasInterventionParticipant(id, user) {
  return Intervention.exists({ _id: id, ...participantFilter(user) });
}
