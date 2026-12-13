import { Types } from "mongoose";
import Intervention from "../models/intervention.model.js";
import Sector from "../models/sector.model.js";

export function findSectorStatistics(clientId, { from, to }) {
  const match = { client: new Types.ObjectId(clientId) };
  if (from || to) {
    match.createdAt = {
      ...(from && { $gte: new Date(`${from}T00:00:00.000Z`) }),
      ...(to && { $lte: new Date(`${to}T23:59:59.999Z`) }),
    };
  }

  const completed = { $eq: ["$status", "completed"] };

  return Intervention.aggregate([
    { $match: match },
    {
      $group: {
        _id: "$sector",
        total: { $sum: 1 },
        completed: { $sum: { $cond: [completed, 1, 0] } },
        averageMinutes: {
          $avg: {
            $cond: [
              { $and: [completed, { $eq: [{ $type: "$completedAt" }, "date"] }] },
              { $divide: [{ $subtract: ["$completedAt", "$createdAt"] }, 60_000] },
              null,
            ],
          },
        },
      },
    },
    {
      $lookup: {
        from: Sector.collection.name,
        localField: "_id",
        foreignField: "_id",
        as: "sector",
      },
    },
    {
      $project: {
        _id: 0,
        sectorId: "$_id",
        label: { $ifNull: [{ $arrayElemAt: ["$sector.label", 0] }, null] },
        total: 1,
        completed: 1,
        averageMinutes: 1,
      },
    },
    { $sort: { label: 1, sectorId: 1 } },
  ]);
}
