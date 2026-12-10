import Site from "../models/site.model.js";

export function findSitesByOwner(ownerId) {
  return Site.find({ owner: ownerId });
}

export function insertSite(site) {
  return Site.create(site);
}
