import { activeSectorExists } from "../repositories/sector.repository.js";
import { insertSite } from "../repositories/site.repository.js";
import { AppError } from "../utils/AppError.js";

export async function createSite(ownerId, { name, address, sector, location }) {
  const activeSector = await activeSectorExists(sector);
  if (!activeSector) {
    throw new AppError("Select an active sector", 400);
  }

  return insertSite({ name, address, owner: ownerId, sector, location });
}
