import { Router } from "express";
import {
  addInterventionNoteController,
  claimInterventionController,
  createInterventionController,
  getInterventionController,
  listInterventions,
  listNearbyInterventions,
  updateMissionStatusController,
} from "../controllers/intervention.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.get("/", authenticate, authorizeRoles("client", "technician"), listInterventions);
router.get("/proches", authenticate, authorizeRoles("technician"), listNearbyInterventions);
router.get("/:id", authenticate, authorizeRoles("client", "technician"), getInterventionController);
router.patch("/:id/prise-en-charge", authenticate, authorizeRoles("technician"), claimInterventionController);
router.patch("/:id/statut", authenticate, authorizeRoles("technician"), updateMissionStatusController);
router.post("/:id/notes", authenticate, authorizeRoles("client", "technician"), addInterventionNoteController);
router.post("/", authenticate, authorizeRoles("client"), createInterventionController);

export default router;
