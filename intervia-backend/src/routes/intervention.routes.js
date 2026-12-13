import { Router } from "express";
import {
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
router.post("/", authenticate, authorizeRoles("client"), createInterventionController);

export default router;
