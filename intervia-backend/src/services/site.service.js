import { activeSectorExists } from "../repositories/sector.repository.js";
import { hasSiteReports } from "../repositories/intervention.repository.js";
import { findOwnedSite, insertSite, updateOwnedSite } from "../repositories/site.repository.js";
import { AppError } from "../utils/AppError.js";

export async function createSite(ownerId, { name, address, sector, location }) {
  const activeSector = await activeSectorExists(sector);
  if (!activeSector) {
    throw new AppError("Select an active sector", 400);
  }

  return insertSite({ name, address, owner: ownerId, sector, location });
}

async function geographyIsLocked(site) {
  return Boolean(site.firstReportAt) || await hasSiteReports(site._id);
}

export async function getSiteDetails(siteId, ownerId) {
  const site = await findOwnedSite(siteId, ownerId);
  if (!site) throw new AppError("Site not found", 404);

  return { ...site.toObject(), geographyLocked: await geographyIsLocked(site) };
}

export async function updateSite(siteId, ownerId, changes) {
  const site = await findOwnedSite(siteId, ownerId);
  if (!site) throw new AppError("Site not found", 404);

  const { sector, location, ...updates } = changes;
  if (sector && !site.sector.equals(sector)) updates.sector = sector;
  if (location && location.coordinates.some(
    (coordinate, index) => coordinate !== site.location.coordinates[index],
  )) {
    updates.location = location;
  }

  const changesGeography = updates.sector !== undefined || updates.location !== undefined;
  if (changesGeography && await geographyIsLocked(site)) {
    throw new AppError("Location and sector are locked after the first report", 409);
  }
  if (updates.sector && !(await activeSectorExists(updates.sector))) {
    throw new AppError("Select an active sector", 400);
  }

  if (!Object.keys(updates).length) return site;

  const saved = await updateOwnedSite(siteId, ownerId, updates, changesGeography);
  if (saved) return saved;

  if (changesGeography && await findOwnedSite(siteId, ownerId)) {
    throw new AppError("Location and sector are locked after the first report", 409);
  }
  throw new AppError("Site not found", 404);
}
