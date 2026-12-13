import { Router } from "express";
import { listSectorStatistics } from "../controllers/statistics.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.get("/secteurs", authenticate, authorizeRoles("client"), listSectorStatistics);

export default router;
