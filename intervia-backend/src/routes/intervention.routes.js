import { Router } from "express";
import { createInterventionController } from "../controllers/intervention.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.post("/", authenticate, authorizeRoles("client"), createInterventionController);

export default router;
