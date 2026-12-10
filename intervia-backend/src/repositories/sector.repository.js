import Sector from "../models/sector.model.js";

export function findActiveSectors() {
  return Sector.find({ active: true });
}

export function activeSectorExists(sectorId) {
  return Sector.exists({ _id: sectorId, active: true });
}
