import Site from "../models/site.model.js";

export function findSitesByOwner(ownerId) {
  return Site.find({ owner: ownerId });
}

export function insertSite(site) {
  return Site.create(site);
}

export function findOwnedSite(siteId, ownerId, session) {
  return Site.findOne({ _id: siteId, owner: ownerId }).session(session ?? null);
}

export function updateOwnedSite(siteId, ownerId, changes, requiresUnlockedSite) {
  const filter = { _id: siteId, owner: ownerId };
  if (requiresUnlockedSite) filter.firstReportAt = null;

  return Site.findOneAndUpdate(filter, { $set: changes }, {
    returnDocument: "after",
    runValidators: true,
  });
}

export function lockSiteForFirstReport(siteId, ownerId, date, session) {
  return Site.findOneAndUpdate(
    { _id: siteId, owner: ownerId, firstReportAt: null },
    { $set: { firstReportAt: date } },
    { returnDocument: "after", session },
  );
}
