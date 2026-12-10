import Site from "../models/site.model.js";

export function findSitesByOwner(ownerId) {
  return Site.find({ owner: ownerId });
}
