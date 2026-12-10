import { findActiveSectors } from "../repositories/sector.repository.js";

export async function listSectors(req, res, next) {
  try {
    const sectors = await findActiveSectors();
    return res.status(200).json({
      sectors,
    });
  } catch (error) {
    next(error);
  }
}
