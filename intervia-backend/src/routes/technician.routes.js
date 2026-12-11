import { Router } from "express";
import { updatePosition } from "../controllers/technician.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.patch("/me/position", authenticate, authorizeRoles("technician"), updatePosition);

export default router;
