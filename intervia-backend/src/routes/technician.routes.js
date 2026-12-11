import { Router } from "express";
import { getPosition, updatePosition } from "../controllers/technician.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.get("/me/position", authenticate, authorizeRoles("technician"), getPosition);
router.patch("/me/position", authenticate, authorizeRoles("technician"), updatePosition);

export default router;
