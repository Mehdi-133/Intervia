import mongoose from "mongoose";

export async function hasSiteReports(siteId) {
  const report = await mongoose.connection.collection("interventions").findOne(
    { site: siteId },
    { projection: { _id: 1 } },
  );
  return Boolean(report);
}
