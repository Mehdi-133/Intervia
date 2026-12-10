import Sector from "../models/sector.model.js";

export function findActiveSectors() {
  return Sector.find({ active: true });
}
