import Site from "../models/site.model.js";

export function findSitesByOwner(ownerId) {
  return Site.find({ owner: ownerId });
}

export function insertSite(site) {
  return Site.create(site);
}

export function findOwnedSite(siteId, ownerId) {
  return Site.findOne({ _id: siteId, owner: ownerId });
}

export function updateOwnedSite(siteId, ownerId, changes, requiresUnlockedSite) {
  const filter = { _id: siteId, owner: ownerId };
  if (requiresUnlockedSite) filter.firstReportAt = null;

  return Site.findOneAndUpdate(filter, { $set: changes }, {
    returnDocument: "after",
    runValidators: true,
  });
}
