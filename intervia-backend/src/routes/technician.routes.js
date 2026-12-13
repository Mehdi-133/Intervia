import { Router } from "express";
import { getAvailability, getPosition, updateAvailability, updatePosition } from "../controllers/technician.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.get("/me/position", authenticate, authorizeRoles("technician"), getPosition);
router.patch("/me/position", authenticate, authorizeRoles("technician"), updatePosition);

router.get("/me/disponibilite", authenticate, authorizeRoles("technician"), getAvailability);
router.patch("/me/disponibilite", authenticate, authorizeRoles("technician"), updateAvailability);

export default router;
