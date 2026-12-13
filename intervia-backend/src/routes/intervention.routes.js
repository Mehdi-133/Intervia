import { Router } from "express";
import {
  claimInterventionController,
  createInterventionController,
  getInterventionController,
  listInterventions,
  listNearbyInterventions,
} from "../controllers/intervention.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.get("/", authenticate, authorizeRoles("client"), listInterventions);
router.get("/proches", authenticate, authorizeRoles("technician"), listNearbyInterventions);
router.get("/:id", authenticate, authorizeRoles("client", "technician"), getInterventionController);
router.patch("/:id/prise-en-charge", authenticate, authorizeRoles("technician"), claimInterventionController);
router.post("/", authenticate, authorizeRoles("client"), createInterventionController);

export default router;
